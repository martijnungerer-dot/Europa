import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// Twee losse HTML-bestanden met de map kaarten/ ernaast: de pagina, en het 3D-bord dat ze in een kader toont.
export default defineConfig(({ mode }) => ({
  base: "./",
  assetsInclude: ["**/*.bin"],
  ...(mode === "bord" && { publicDir: false as const, build: { emptyOutDir: false, rollupOptions: { input: "bord.html" } } }),
  plugins: [react(), viteSingleFile()],
  // Het bord hiernaast gebruikt dezelfde pakketten als deze pagina.
  resolve: { dedupe: ["react", "react-dom", "three", "@supabase/supabase-js"] },
  server: { fs: { allow: ["../.."] } },
}));
