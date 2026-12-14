import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettierConfig from "eslint-config-prettier";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Disable ESLint rules that conflict with Prettier formatting.
  prettierConfig,
  {
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/no-explicit-any": "warn",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    // Opt-in production build dir (NEXT_DIST_DIR) used when a dev server runs.
    ".next-build/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Hand-written service worker: runs in the ServiceWorker global scope, not
    // the browser/jsdom one ESLint is configured for.
    "public/sw.js",
  ]),
]);

export default eslintConfig;
