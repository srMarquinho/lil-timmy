import eslintReact from "@eslint-react/eslint-plugin";
import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import tseslint from "typescript-eslint";

// Local ESLint plugin for project-specific code style rules.
const localPlugin = {
  rules: {
    // Require `{ ... }` blocks on non-empty switch cases (e.g. `case "happy": { ... }`).
    "switch-case-blocks": {
      meta: {
        type: "layout",
        docs: {
          description: "Require block braces `{ ... }` on non-empty switch case clauses",
        },
        schema: [],
        messages: {
          wrapCase: "Wrap switch case body in a `{ ... }` block.",
        },
      },
      create(context) {
        return {
          SwitchCase(node) {
            const { consequent, test } = node;
            // Allow empty fallthrough cases (e.g. `case "a": case "b": { ... }`).
            if (consequent.length === 0) return;
            // Already wrapped in a single `{ ... }` block.
            if (consequent.length === 1 && consequent[0].type === "BlockStatement") return;
            // Allow a bare `default: break;` or `default: return ...;`.
            if (
              test === null &&
              consequent.length === 1 &&
              (consequent[0].type === "BreakStatement" ||
                consequent[0].type === "ReturnStatement")
            ) {
              return;
            }
            context.report({ node, messageId: "wrapCase" });
          },
        };
      },
    },
  },
};

export default tseslint.config(
  { ignores: ["dist", "node_modules", "public/sw.js"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["src/**/*.{ts,tsx}"],
    plugins: {
      local: localPlugin,
    },
    extends: [
      eslintReact.configs["recommended-typescript"],
      reactHooks.configs.flat.recommended,
    ],
    languageOptions: {
      ecmaVersion: 2022,
      globals: {
        ...globals.browser,
        ...globals.es2022,
      },
    },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
      "@typescript-eslint/consistent-type-imports": ["error", { prefer: "type-imports" }],
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "default-case": "error",
      "default-case-last": "error",
      "local/switch-case-blocks": "error",
      eqeqeq: ["error", "always"],
      "no-nested-ternary": "error",
      "no-var": "error",
      "prefer-const": "error",
    },
  },
);
