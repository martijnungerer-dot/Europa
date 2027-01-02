import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

/** Zelfde als in bord/vite.config.ts: beelden die alleen het gewone bord gebruikt, zodat bord.html onder 32 MB blijft. */
const alleen2d: Plugin = {
  name: "alleen-2d",
  enforce: "pre",
  load: (id) => (/\/(kaarten\/portretten|kaartstijl\/kaarten|kaartstijl\/facties)\/[^/]+\.jpg/.test(id) ? 'export default "";' : null),
};

// Twee losse HTML-bestanden met de map kaarten/ ernaast: de pagina, en het 3D-bord dat ze in een kader toont.
export default defineConfig(({ mode }) => ({
  base: "./",
  assetsInclude: ["**/*.bin"],
  ...(mode === "bord" && { publicDir: false as const, build: { emptyOutDir: false, rollupOptions: { input: "bord.html" } } }),
  plugins: [...(mode === "bord" ? [alleen2d] : []), react(), viteSingleFile()],
  // Het bord hiernaast gebruikt dezelfde pakketten als deze pagina.
  resolve: { dedupe: ["react", "react-dom", "three", "@supabase/supabase-js"] },
  server: { fs: { allow: ["../.."] } },
}));
