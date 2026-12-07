import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { createCspPlugin } from "@portfolio/shared/vite";

export default defineConfig({
  base: "/projects/socialgallery/",
  css: {
    postcss: {
      plugins: [],
    },
  },
  plugins: [
    react(),
    tailwindcss(),
    createCspPlugin({
      connectSrc: ["https://jsonplaceholder.typicode.com","https://picsum.photos","https://api.thecatapi.com"],
    }),
  ],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
});
