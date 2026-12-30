import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The page calls /api, and Vite passes those calls on to the Express server.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true, proxy: { "/api": "http://localhost:8082" } },
});
