import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      "next/image": fileURLToPath(new URL("./src/lib/shims/NextImageShim.jsx", import.meta.url)),
      "next/link": fileURLToPath(new URL("./src/lib/shims/NextLinkShim.jsx", import.meta.url)),
      "next/navigation": fileURLToPath(new URL("./src/lib/shims/nextNavigationShim.js", import.meta.url)),
    },
  },
});
