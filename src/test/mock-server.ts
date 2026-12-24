import { afterAll, afterEach, beforeAll } from "vitest";
import { server } from "@mocks/node";

/** Not in setup.ts, because the contract tests start their own server. */
export function setupMockServer() {
  beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
  afterEach(() => {
    server.resetHandlers();
    server.events.removeAllListeners();
  });
  afterAll(() => server.close());
}
