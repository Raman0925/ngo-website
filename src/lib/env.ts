/**
 * Which site this build is for, set with VITE_SITE_ENV at build time:
 * - "production": the live site (sahaswelfaresociety.in), built from the `main` branch.
 * - "staging": the review site on workers.dev, built from the `develop` branch.
 * - "development": local dev server and unit tests.
 *
 * Fail-safe: a production build with no (or an unknown) VITE_SITE_ENV counts as production, so
 * staging-only content can never leak onto the live site by mistake.
 */
export type SiteEnv = "production" | "staging" | "development";

// Read from Vite in the app, and from Node when react-router.config.ts works out which pages to
// prerender (there, import.meta.env may not be set).
const viteEnv = import.meta.env as Record<string, unknown> | undefined;
const nodeEnv: Record<string, string | undefined> =
  typeof process === "undefined" ? {} : process.env;

const raw = (viteEnv?.VITE_SITE_ENV ?? nodeEnv.VITE_SITE_ENV) as string | undefined;
const isProductionBuild = viteEnv?.PROD === true || nodeEnv.NODE_ENV === "production";

export const SITE_ENV: SiteEnv =
  raw === "production" || raw === "staging" || raw === "development"
    ? raw
    : isProductionBuild
      ? "production"
      : "development";

export const IS_PRODUCTION = SITE_ENV === "production";
export const IS_STAGING = SITE_ENV === "staging";

// Set by vite.config.ts as a literal true/false, so production bundles drop staging-only content
// completely (it isn't just hidden). Unit tests and the prerender config fall back to SITE_ENV.
declare const __SHOW_STAGING_CONTENT__: boolean | undefined;

/**
 * Whether content marked `stagingOnly: true` is included. It shows on staging but stays off the
 * live site until it's approved. To publish it, delete its `stagingOnly` line (and move it out of
 * the staging-only list) and release `develop` to `main`.
 */
export const SHOW_STAGING_CONTENT: boolean =
  typeof __SHOW_STAGING_CONTENT__ === "boolean" ? __SHOW_STAGING_CONTENT__ : !IS_PRODUCTION;
