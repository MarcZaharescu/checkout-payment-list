import * as Sentry from "@sentry/react";
import type { LogSink } from "./logger";

interface SentryConfig {
  dsn: string | undefined;
  release: string | undefined;
  /** Tests give a fake one. */
  transport?: Sentry.BrowserOptions["transport"];
}

// The SDK collects all of these by default. "satisfies" fails the build when an update adds a new kind.
const dataCollection = {
  userInfo: false,
  cookies: false,
  httpHeaders: { request: { allow: ["user-agent"] }, response: false },
  httpBodies: [],
  urlQueryParams: { deny: ["search"] },
  graphQL: { document: false, variables: false },
  genAI: { inputs: false, outputs: false },
  mcp: { inputs: false, outputs: false },
  databaseQueryData: false,
  queues: false,
  stackFrameVariables: false,
  frameContextLines: 0,
} satisfies Sentry.ExhaustiveDataCollection;

/** The SDK filters the URLs that it knows. This also covers a URL in any other text, such as an error message. */
function withoutSearchTerm<T>(value: T): T {
  return JSON.parse(
    JSON.stringify(value).replace(
      /([?&]search=)[^&#\s"'\\]*/gi,
      "$1[Filtered]",
    ),
  );
}

const sink: LogSink = ({ name, fields }) => {
  if (name === "payments.response" && fields.resultKind === "notFound") {
    Sentry.logger.info("Payment not found", { ...fields });
    return;
  }
  if (name !== "payments.response" || fields.resultKind !== "error") {
    Sentry.addBreadcrumb({ category: name, data: { ...fields } });
    return;
  }
  const { requestId, status, errorName } = fields;
  const cause = `${status ?? "no response"}, ${errorName}`;
  Sentry.captureException(new Error(`Payments request failed (${cause})`), {
    // Sentry can filter by a tag, but not by a context.
    tags: { requestId, status: status ?? "none" },
    contexts: { payments: { ...fields } },
    fingerprint: [name, cause],
  });
};

/** Starts Sentry and returns what the app connects to it. Without a DSN, it does nothing. */
export function startSentry({ dsn, release, transport }: SentryConfig) {
  if (!dsn) return null;

  Sentry.init({
    dsn,
    release,
    transport,
    dataCollection,
    // MSW writes full responses to the console, so console breadcrumbs would send customer data.
    integrations: (defaults) => [
      ...defaults.filter(({ name }) => name !== "Console"),
      Sentry.browserTracingIntegration(),
    ],
    tracesSampleRate: 1,
    // The SDK's own metadata is never sent, and it can be circular.
    beforeSend: ({ sdkProcessingMetadata, ...event }) => ({
      ...withoutSearchTerm(event),
      sdkProcessingMetadata,
    }),
    beforeSendSpan: withoutSearchTerm,
    beforeSendLog: withoutSearchTerm,
    beforeBreadcrumb: withoutSearchTerm,
  });

  const onError = Sentry.reactErrorHandler();
  return {
    sink,
    rootOptions: {
      onUncaughtError: onError,
      onCaughtError: onError,
      onRecoverableError: onError,
    },
  };
}
