import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "/amigo/",
  plugins: [react()],
  build: {
    outDir: "dist",
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.indexOf("node_modules/echarts") !== -1 || id.indexOf("node_modules/zrender") !== -1 || id.indexOf("node_modules/echarts-for-react") !== -1) {
            return "charts";
          }
          if (id.indexOf("node_modules/three") !== -1) {
            return "three";
          }
          if (id.indexOf("node_modules/react-router") !== -1) {
            return "router";
          }
          return undefined;
        },
      },
    },
  },
  server: {
    proxy: {
      "/amigo/api": {
        target: "http://127.0.0.1:8000",
        changeOrigin: false,
        rewrite: (path) => path.replace(/^\/amigo/, ""),
      },
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
    globals: true,
    exclude: ["e2e/**", "node_modules/**", "dist/**"],
    css: true,
  },
});
