import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

/** Portretten en art van facties, scheepsdelen, gebeurtenissen en tegels die alleen het gewone bord gebruikt: op de 3D-tafel liggen de hele kaarten, en het bestand moet onder 32 MB blijven. */
const alleen2d: Plugin = {
  name: "alleen-2d",
  enforce: "pre",
  load: (id) => (/\/(kaarten\/portretten|kaartstijl\/kaarten|kaartstijl\/(facties|events|infra)|kaartstijl\/schip(?=\/GS-))\/(?!publieke-werken)[^/]+\.jpg/.test(id) ? 'export default "";' : null),
};

// Eén los HTML-bestand: openen in een browser is genoeg, zonder internet.
export default defineConfig({
  base: "./",
  assetsInclude: ["**/*.bin"],
  // `npm run build:3d` bouwt het bord in 3D in een eigen map; zonder deze keuze is het het gewone bord.
  ...(process.env.BORD === "3d" && { build: { outDir: "dist-3d", rollupOptions: { input: "drie.html" } } }),
  plugins: [...(process.env.BORD === "3d" ? [alleen2d] : []), react(), viteSingleFile()],
  server: { fs: { allow: ["../.."] } },
});
