import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// Static build for GitHub Pages.
// BASE_PATH is set by the deploy workflow (e.g. "/nya-birthday/"); defaults to "/" locally.
const base = process.env.BASE_PATH ?? "/";

export default defineConfig({
  tanstackStart: {
    // Render the page to plain HTML at build time (output: .output/public/index.html).
    prerender: { enabled: true, crawlLinks: true },
  },
  vite: { base },
});
