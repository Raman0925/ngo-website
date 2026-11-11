import type { Config } from "@react-router/dev/config";
import { getPrerenderPaths } from "./src/lib/prerender-paths";

export default {
  appDirectory: "src/app",
  ssr: false,
  async prerender() {
    return getPrerenderPaths();
  },
} satisfies Config;
