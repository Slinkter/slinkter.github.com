import "@portfolio/shared/zod";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "@portfolio/ui/styles";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { restoreSpaPath } from "@portfolio/shared";
import { App } from "./app/App";

restoreSpaPath(import.meta.env.BASE_URL);

const rootElement = document.getElementById("root");
if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
