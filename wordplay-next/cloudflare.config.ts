import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  accountId: "1e1d23d623382146c4ca714472fe4e7e",
  worker: {
    name: "wordplay",
    entrypoint: "./worker/index.ts",
    assets: { runWorkerFirst: ["/api/*"] },
    env: {
      ASSETS: bindings.assets(),
      YANDEX_DICTIONARY_API_KEY: bindings.secret(),
    },
    compatibilityDate: "2026-12-22",
    domains: ["wordplay.calebguy.com"],
    observability: {
      enabled: true,
      traces: { enabled: true, headSamplingRate: 0.05 },
    },
  },
});
