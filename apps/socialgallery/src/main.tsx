import "@portfolio/shared/zod";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "@portfolio/ui/styles";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { installDemoTransport, restoreSpaPath } from "@portfolio/shared";
import { demoRoutes } from "./app/demo";
import { App } from "./app/App";

installDemoTransport(demoRoutes);
restoreSpaPath(import.meta.env.BASE_URL);

const rootElement = document.getElementById("root");
if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
