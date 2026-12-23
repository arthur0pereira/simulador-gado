import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "simulador-gado",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-19",
    compatibilityFlags: ["nodejs_compat"],
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      DATABASE_URL: bindings.secret(),
      BETTER_AUTH_SECRET: bindings.secret(),
      BETTER_AUTH_URL: bindings.secret(),
      ADMIN_EMAIL: bindings.secret(),
      ADMIN_PASSWORD: bindings.secret(),
      INFINITEPAY_HANDLE: bindings.secret(),
      INFINITEPAY_API_URL: bindings.secret(),
      INFINITEPAY_API_KEY: bindings.secret(),
      WEBHOOK_SECRET: bindings.secret(),
      RESEND_API_KEY: bindings.secret(),
      EMAIL_FROM: bindings.secret(),
    },
  }),
});
