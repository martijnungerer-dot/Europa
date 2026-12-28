import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// Eén HTML-bestand met de map kaarten/ ernaast.
export default defineConfig({
  base: "./",
  plugins: [react(), viteSingleFile()],
  // Het bord hiernaast gebruikt dezelfde React als deze pagina.
  resolve: { dedupe: ["react", "react-dom"] },
  server: { fs: { allow: ["../.."] } },
});
