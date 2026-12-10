import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Mesmo atalho do tsconfig: "@/lib/x" -> "src/lib/x".
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    // Datas fixas no fuso de Brasília deixam os testes previsíveis em qualquer máquina.
    env: { TZ: "America/Sao_Paulo" },
  },
});
