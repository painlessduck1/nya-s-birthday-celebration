import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// Static build for GitHub Pages.
// BASE_PATH is set by the deploy workflow (e.g. "/nya-birthday/"); defaults to "/" locally.
const base = process.env.BASE_PATH ?? "/";

export default defineConfig({
  tanstackStart: {
    spa: { enabled: true },
    prerender: { enabled: true, crawlLinks: true },
  },
  vite: { base },
  nitro: { preset: "static" },
});
