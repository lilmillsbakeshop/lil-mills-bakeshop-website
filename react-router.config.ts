import type { Config } from "@react-router/dev/config";
import { vercelPreset } from "@vercel/react-router/vite";

export default {
  ssr: true,
  // Public pages to render to static HTML at build time.
  prerender: ["/", "/contact"],
  presets: [vercelPreset()],
  // Opt in to React Router 8 behavior now to keep the upgrade small.
  future: {
    v8_middleware: true,
    v8_splitRouteModules: true,
    v8_viteEnvironmentApi: true,
    v8_passThroughRequests: true,
    v8_trailingSlashAwareDataRequests: true,
  },
} satisfies Config;
