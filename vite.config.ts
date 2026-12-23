import { defineConfig } from "vite";
import vinext from "vinext";
import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig({
  // mesma porta do BETTER_AUTH_URL, no desenvolvimento e na prévia
  server: { port: 3000, strictPort: true },
  preview: { port: 3000, strictPort: true },
  // Preparada já na subida: descoberta no meio do uso, o Vite refaz o cache e o worker
  // fica apontando para a versão antiga ("file does not exist ... optimize deps").
  environments: { rsc: { optimizeDeps: { include: ["@better-auth/utils/password"] } } },
  plugins: [
    vinext(),
    cloudflare({
      viteEnvironment: {
        name: "rsc",
        childEnvironments: ["ssr"],
      },
    }),
  ],
});
