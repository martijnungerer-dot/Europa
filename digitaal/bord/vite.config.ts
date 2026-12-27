import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// Eén los HTML-bestand: openen in een browser is genoeg, zonder internet.
export default defineConfig({
  base: "./",
  plugins: [react(), viteSingleFile()],
  server: { fs: { allow: ["../.."] } },
});
