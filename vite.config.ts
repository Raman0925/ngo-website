import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig(({ command }) => {
  // Same rule as src/lib/env.ts: builds default to production; only an explicit "staging" (or
  // "development") build, or the dev server, includes staging-only content.
  const siteEnv = process.env.VITE_SITE_ENV ?? (command === "build" ? "production" : "development");
  const showStagingContent = siteEnv === "staging" || siteEnv === "development";
  return {
    define: { __SHOW_STAGING_CONTENT__: JSON.stringify(showStagingContent) },
    plugins: [tailwindcss(), reactRouter(), tsconfigPaths()],
  };
});
