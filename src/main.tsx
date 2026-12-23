import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import { setLogSink } from "./observability/logger";
import { startSentry } from "./observability/sentry-sink";

const sentry = startSentry({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  release: import.meta.env.VITE_RELEASE,
});

if (sentry) {
  setLogSink(sentry.sink);
} else if (import.meta.env.DEV) {
  setLogSink(({ name, fields }) => console.info(name, fields));
}

async function enableMocking() {
  if (!import.meta.env.DEV && import.meta.env.VITE_USE_MOCKS !== "true") {
    return;
  }

  try {
    const { worker } = await import("./mocks/browser");
    await worker.start();
    console.log("Mock Service Worker started");
  } catch (error) {
    console.error("Failed to start Mock Service Worker:", error);
  }
}

enableMocking().then(() => {
  ReactDOM.createRoot(
    document.getElementById("root")!,
    sentry?.rootOptions,
  ).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
});
