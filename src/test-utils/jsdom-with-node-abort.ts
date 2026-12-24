import { builtinEnvironments, type Environment } from "vitest/environments";

// Node's fetch rejects the AbortSignal of jsdom, so the tests keep the classes of Node.
const { AbortController, AbortSignal } = globalThis;

const { jsdom } = builtinEnvironments;

export default {
  ...jsdom,
  async setup(global, options) {
    const environment = await jsdom.setup(global, options);
    Object.assign(global, { AbortController, AbortSignal });
    return environment;
  },
} satisfies Environment;
