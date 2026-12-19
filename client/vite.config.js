import { defineConfig, loadEnv } from "vite";
export default defineConfig(({ mode }) => {
  const { API_TARGET } = loadEnv(mode, import.meta.dirname, "");
  return {
    esbuild: { jsx: "automatic" },
    server: {
      host: "127.0.0.1",
      port: 5173,
      proxy: { "/api": API_TARGET || "http://127.0.0.1:4000" },
      fs: { allow: [import.meta.dirname + "/.."] },
    },
  };
});
