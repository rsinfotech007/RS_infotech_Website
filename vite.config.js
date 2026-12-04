
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// The domain used in sitemap.xml and robots.txt. Change it here.
const SITE_URL = "https://infotech-rs.com";

// Vite copies public/ untouched, so fill %SITE_URL% in after the build.
function siteUrl() {
  let outDir;
  return {
    name: "site-url",
    apply: "build",
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      for (const name of ["sitemap.xml", "robots.txt"]) {
        const file = resolve(outDir, name);
        writeFileSync(file, readFileSync(file, "utf8").replaceAll("%SITE_URL%", SITE_URL));
      }
    },
  };
}

export default defineConfig({
  base: "/", // served from the domain root
  plugins: [react(), siteUrl()],

  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            if (
              id.includes("react") ||
              id.includes("react-dom") ||
              id.includes("react-router")
            ) {
              return "react-vendor";
            }

            if (id.includes("lucide-react")) {
              return "icons";
            }
          }
        },
      },
    },
  },
});
