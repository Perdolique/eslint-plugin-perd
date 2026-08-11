import eslintPlugin from "eslint-plugin-eslint-plugin";
import n from "eslint-plugin-n";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: ["dist/**", "node_modules/**"],
  },
  ...tseslint.configs.recommended,
  eslintPlugin.configs.recommended,
  n.configs["flat/recommended-module"],
  {
    rules: {
      "eslint-plugin/require-meta-docs-url": [
        "error",
        {
          pattern:
            "https://github.com/Perdolique/eslint-plugin-perd/blob/master/docs/rules/{{name}}.md",
        },
      ],
      "eslint-plugin/require-meta-languages": "error",
    },
  },
);
