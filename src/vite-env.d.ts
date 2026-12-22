/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "true" starts the mock API in a build. Off by default (ADR 0012). */
  readonly VITE_USE_MOCKS?: string;
}
