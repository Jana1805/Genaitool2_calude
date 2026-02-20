import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite config: enables React fast-refresh in dev and optimises build output.
// The server proxy forwards /api/* requests to your backend during development,
// so you never have to hard-code the backend URL in frontend code.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      // Any request starting with /api is forwarded to the backend.
      // Change the target URL to match wherever your backend is running.
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
    },
  },
});