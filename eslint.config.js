import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist", "coverage", "public", ".verify"] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}", "e2e/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@testing-library/react",
              importNames: ["fireEvent"],
              message: "Use @testing-library/user-event.",
            },
          ],
          patterns: [
            {
              regex: "^\\.\\./",
              message: "Use an alias, such as @features/ (vite.config.ts).",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/**/*.test.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "CallExpression[callee.name='logEvent'] SpreadElement",
          message:
            "Name each field. A spread can log a search term or customer data.",
        },
        {
          selector:
            ":matches(FunctionDeclaration, VariableDeclarator)[id.name=/^[A-Z]/] CallExpression[callee.name=/^use(Layout)?Effect$/]",
          message: "Put the effect in a named hook (docs/conventions.md).",
        },
        {
          selector: "JSXSpreadAttribute",
          message: "Name each prop, so that a reader sees what is passed.",
        },
        {
          selector: "JSXText[value=/\\p{L}/u]",
          message: "Take the text from I18N.",
        },
      ],
    },
  },
  {
    files: ["src/**/*.test.{ts,tsx}", "e2e/**/*.spec.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "CallExpression[arguments.0.value=/^D\\d+/]",
          message: "Name the input and the expected result, not the item id.",
        },
      ],
    },
  },
  {
    // Supplied by the challenge and kept as they are (docs/adr/0006).
    files: ["src/App.test.tsx", "src/mocks/**"],
    rules: {
      "no-restricted-imports": "off",
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-unused-vars": "off",
    },
  },
  prettier,
);
