import type { ESLint, Linter, Rule } from "eslint";
import vueParser from "vue-eslint-parser";

import packageMetadata from "../package.json" with { type: "json" };
import noComplexVIf from "./rules/no-complex-v-if.ts";

interface PerdPlugin extends ESLint.Plugin {
  meta: {
    name: "eslint-plugin-perd";
    namespace: "perd";
    version: string;
  };
  rules: {
    "no-complex-v-if": Rule.RuleModule;
  };
  configs: {
    recommended: Linter.Config[];
  };
}

const plugin: PerdPlugin = {
  meta: {
    name: "eslint-plugin-perd",
    namespace: "perd",
    version: packageMetadata.version,
  },
  rules: {
    "no-complex-v-if": noComplexVIf,
  },
  configs: {
    recommended: [],
  },
};

plugin.configs.recommended.push({
  name: "perd/recommended",
  files: ["**/*.vue"],
  languageOptions: {
    ecmaVersion: "latest",
    parser: vueParser,
    parserOptions: {
      sourceType: "module",
    },
    sourceType: "module",
  },
  plugins: {
    perd: plugin,
  },
  rules: {
    "perd/no-complex-v-if": "error",
  },
});

export default plugin;
