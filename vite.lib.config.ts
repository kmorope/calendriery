import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
  build: {
    emptyOutDir: false,
    copyPublicDir: false,
    lib: {
      entry: resolve(__dirname, "src/index.ts"),
      name: "Calendriery",
      formats: ["es", "umd"],
      fileName: (format) => `calendriery.${format}.js`,
    },
  },
});
