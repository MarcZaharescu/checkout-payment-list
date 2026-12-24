import { Component, type ErrorInfo, type ReactNode } from "react";
import { logEvent } from "./logger";

export interface ErrorBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch({ name, message }: Error, { componentStack }: ErrorInfo) {
    logEvent({
      name: "ui.render_error",
      fields: {
        errorName: name,
        message,
        componentStack: componentStack ?? "",
      },
    });
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
