import assert from "node:assert/strict";
import { describe, it } from "node:test";

import typescriptParser from "@typescript-eslint/parser";
import { ESLint } from "eslint";

import packageMetadata from "../package.json" with { type: "json" };
import plugin from "../src/index.ts";

describe("plugin", () => {
  it("exposes only a default export", async () => {
    const pluginModule: Record<string, unknown> = await import("../src/index.ts");

    assert.deepEqual(Object.keys(pluginModule), ["default"]);
    assert.equal(plugin.meta.name, "eslint-plugin-perd");
    assert.equal(plugin.meta.namespace, "perd");
    assert.equal(plugin.meta.version, packageMetadata.version);
    assert.equal(plugin.rules["no-complex-v-if"] !== undefined, true);
  });

  it("limits the recommended config to Vue files", async () => {
    const eslint = new ESLint({
      overrideConfig: plugin.configs.recommended,
      overrideConfigFile: true,
    });
    const config = await eslint.calculateConfigForFile("index.js");

    assert.ok(config);
    assert.equal(config.plugins.perd, undefined);
    assert.equal(config.rules?.["perd/no-complex-v-if"], undefined);
  });

  it("lints Vue templates through the recommended config", async () => {
    const eslint = new ESLint({
      overrideConfig: plugin.configs.recommended,
      overrideConfigFile: true,
    });
    const [result] = await eslint.lintText(
      "<template><div v-if=\"status === 'active'\" /></template>",
      { filePath: "Component.vue" },
    );

    assert.ok(result);
    assert.equal(result.errorCount, 1);
    assert.equal(result.messages[0]?.ruleId, "perd/no-complex-v-if");
    assert.equal(result.messages[0]?.messageId, "extractCondition");
  });

  it("preserves a user-provided TypeScript parser for script blocks", async () => {
    const eslint = new ESLint({
      overrideConfig: [
        ...plugin.configs.recommended,
        {
          files: ["**/*.vue"],
          languageOptions: {
            parserOptions: {
              parser: typescriptParser,
            },
          },
        },
      ],
      overrideConfigFile: true,
    });
    const code = `
      <script setup lang="ts">
      const isVisible: boolean = true
      </script>
      <template><div v-if="isVisible && true" /></template>
    `;
    const [result] = await eslint.lintText(code, { filePath: "TypedComponent.vue" });

    assert.ok(result);
    assert.equal(result.fatalErrorCount, 0);
    assert.equal(result.errorCount, 1);
    assert.equal(result.messages[0]?.ruleId, "perd/no-complex-v-if");
  });
});
