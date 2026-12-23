/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "true" starts the mock API in a build. Off by default (ADR 0012). */
  readonly VITE_USE_MOCKS?: string;
  /** Sentry starts only when a build has it. Set in Vercel, never in the repo. */
  readonly VITE_SENTRY_DSN?: string;
  /** The git SHA. Set by vite.config.ts from the Vercel build. */
  readonly VITE_RELEASE?: string;
}
