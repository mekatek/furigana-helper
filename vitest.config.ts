import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    deps: {
      optimizer: {
        web: {
          exclude: ["lindera-wasm-web-ipadic"],
        },
      },
    },
  },
});
