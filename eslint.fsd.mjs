/** Fábrica de configuración plana ESLint 10 con límites estrictos FSD y aislamiento entre apps. */
import js from "@fsd/eslint-js";
import { defineConfig, globalIgnores } from "@fsd/eslint/config";
import reactHooks from "@fsd/eslint-plugin-react-hooks";
import { reactRefresh } from "@fsd/eslint-plugin-react-refresh";
import globals from "@fsd/globals";
import tseslint from "typescript-eslint";

const boundary = (files, forbidden, message) => ({
  files,
  rules: {
    "no-restricted-imports": ["error", { patterns: [{ group: forbidden, message }] }],
  },
});

const UPPER_THAN_ENTITIES = [
  "@/app/**",
  "@/pages/**",
  "@/widgets/**",
  "@/features/**",
  "@/entities/**",
];
const DEEP_SLICE_IMPORTS = ["@/entities/*/*", "@/features/*/*", "@/widgets/*/*"];
const CROSS_APP_IMPORTS = ["**/apps/**", "../apps/**", "../../apps/**"];

export function createFsdConfig({ enforceFsd = true, extraIgnores = [] } = {}) {
  const configs = [
    globalIgnores(["dist", "coverage", "playwright-report", "test-results", ...extraIgnores]),
    {
      files: ["**/*.{ts,tsx}"],
      extends: [
        js.configs.recommended,
        tseslint.configs.recommended,
        reactHooks.configs.flat.recommended,
        reactRefresh.configs.vite(),
      ],
      languageOptions: { globals: { ...globals.browser, ...globals.node } },
      linterOptions: { reportUnusedDisableDirectives: "error" },
      rules: {
        "no-console": ["error", { allow: ["error"] }],
        "@typescript-eslint/no-explicit-any": "error",
        "no-restricted-imports": [
          "error",
          {
            patterns: [
              {
                group: CROSS_APP_IMPORTS,
                message: "Una app nunca puede importar de otra app; usa @portfolio/*.",
              },
            ],
          },
        ],
      },
    },
  ];

  if (enforceFsd) {
    configs.push(
      boundary(
        ["src/shared/**"],
        [...UPPER_THAN_ENTITIES, ...CROSS_APP_IMPORTS],
        "shared no puede depender de capas superiores ni de otras apps.",
      ),
      boundary(
        ["src/entities/**"],
        [...UPPER_THAN_ENTITIES, ...CROSS_APP_IMPORTS],
        "Una entidad solo depende de shared; dentro del slice usa rutas relativas.",
      ),
      boundary(
        ["src/features/**"],
        ["@/app/**", "@/pages/**", "@/widgets/**", "@/features/**", ...DEEP_SLICE_IMPORTS, ...CROSS_APP_IMPORTS],
        "Una feature solo depende de entities (por su index) y shared.",
      ),
      boundary(
        ["src/widgets/**"],
        ["@/app/**", "@/pages/**", "@/widgets/**", ...DEEP_SLICE_IMPORTS, ...CROSS_APP_IMPORTS],
        "Un widget solo depende de capas inferiores por su index.",
      ),
      boundary(
        ["src/pages/**"],
        ["@/app/**", "@/pages/**", ...DEEP_SLICE_IMPORTS, ...CROSS_APP_IMPORTS],
        "Una página solo depende de capas inferiores por su index.",
      ),
    );
  }

  return defineConfig(...configs);
}
