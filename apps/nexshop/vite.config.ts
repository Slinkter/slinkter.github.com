import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { createCspPlugin } from "@portfolio/shared/vite";

export default defineConfig({
  base: "/projects/nexshop/",
  css: {
    postcss: {
      plugins: [],
    },
  },
  plugins: [
    react(),
    tailwindcss(),
    createCspPlugin({
      connectSrc: ["https://dummyjson.com","https://fakestoreapi.com","https://*.googleapis.com","https://*.firebaseio.com"],
    }),
  ],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
});
