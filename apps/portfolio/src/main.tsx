import "@portfolio/shared/zod";
import "@portfolio/ui/styles";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app/App";

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("No se encontró el elemento #root para montar la portada.");
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
