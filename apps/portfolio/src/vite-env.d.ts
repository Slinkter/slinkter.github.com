/// <reference types="vite/client" />

declare module "@portfolio/ui/styles";

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_STATUS_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
