import path from "node:path"
import tailwindcss from "@tailwindcss/vite"
import { tanstackRouter } from "@tanstack/router-plugin/vite"
import react from "@vitejs/plugin-react-swc"
import { defineConfig } from "vite"

// https://vitejs.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  plugins: [
    tanstackRouter({
      target: "react",
      autoCodeSplitting: true,
    }),
    react(),
    tailwindcss(),
  ],
  server: {
    // Same-origin API calls (VITE_API_URL empty) are forwarded to the backend by
    // the dev server, so the app works whatever local port VS Code tunnels it to.
    // See NETWORK_TROUBLSHOOTING.md.
    proxy: {
      "/api": "http://localhost:8000",
    },
  },
})
