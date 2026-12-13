import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig(({ command }) => {
  const siteEnv = process.env.VITE_SITE_ENV ?? (command === "build" ? "production" : "development");
  const showStagingContent = siteEnv === "staging" || siteEnv === "development";
  return {
    define: { __SHOW_STAGING_CONTENT__: JSON.stringify(showStagingContent) },
    plugins: [tailwindcss(), reactRouter(), tsconfigPaths()],
  };
});
