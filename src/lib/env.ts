export type SiteEnv = "production" | "staging" | "development";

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

declare const __SHOW_STAGING_CONTENT__: boolean | undefined;

export const SHOW_STAGING_CONTENT: boolean =
  typeof __SHOW_STAGING_CONTENT__ === "boolean" ? __SHOW_STAGING_CONTENT__ : !IS_PRODUCTION;
