import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// Eén los HTML-bestand: openen in een browser is genoeg, zonder internet.
export default defineConfig({
  base: "./",
  assetsInclude: ["**/*.bin"],
  // `npm run build:3d` bouwt het bord in 3D in een eigen map; zonder deze keuze is het het gewone bord.
  ...(process.env.BORD === "3d" && { build: { outDir: "dist-3d", rollupOptions: { input: "drie.html" } } }),
  plugins: [react(), viteSingleFile()],
  server: { fs: { allow: ["../.."] } },
});
