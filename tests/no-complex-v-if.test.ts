import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { Linter, RuleTester } from "eslint";
import vueParser from "vue-eslint-parser";

import rule from "../src/rules/no-complex-v-if.ts";

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const ruleTester = new RuleTester({
  languageOptions: {
    ecmaVersion: "latest",
    parser: vueParser,
    sourceType: "module",
  },
});

ruleTester.run("no-complex-v-if", rule, {
  valid: [
    { code: '<template><div v-if="isVisible" /></template>' },
    { code: '<template><div v-if="this.isVisible" /></template>' },
    { code: '<template><div v-if="user.isAdmin" /></template>' },
    { code: '<template><div v-if="account?.permissions?.admin" /></template>' },
    { code: '<template><div v-if="states[currentState]" /></template>' },
    { code: '<template><div v-if="states[settings.currentState]" /></template>' },
    { code: '<template><div v-if="items[0]" /></template>' },
    { code: "<template><div v-if=\"items['active']\" /></template>" },
    { code: '<template><div v-if="items[`active`]" /></template>' },
    {
      code: '<template><div v-else v-show="ready" :class="ready && active" @click="run() && track()">{{ ready && active }}</div></template>',
    },
    {
      code: '<template><template v-for="item in items"><div v-if="item.status === selectedStatus" /></template></template>',
    },
    {
      code: '<template><template v-for="(item, index) in items"><section><div v-if="index > 0 && item.active" /></section></template></template>',
    },
    {
      code: '<template><Child v-slot="{ user }"><div v-if="user.active && enabled" /></Child></template>',
    },
  ],
  invalid: [
    {
      code: "<template><div v-if=\"status === 'active'\" /></template>",
      errors: [
        {
          messageId: "extractCondition",
          line: 1,
          column: 22,
          endLine: 1,
          endColumn: 41,
        },
      ],
      output: null,
    },
    {
      code: '<template><div v-if="!isVisible" /></template>',
      errors: [{ messageId: "extractCondition" }],
      output: null,
    },
    {
      code: '<template><div v-if="isReady && hasAccess" /></template>',
      errors: [{ messageId: "extractCondition" }],
      output: null,
    },
    {
      code: '<template><div v-if="canShow()" /></template>',
      errors: [{ messageId: "extractCondition" }],
      output: null,
    },
    {
      code: '<template><div v-if="condition ? first : second" /></template>',
      errors: [{ messageId: "extractCondition" }],
      output: null,
    },
    {
      code: '<template><div v-if="count + 1" /></template>',
      errors: [{ messageId: "extractCondition" }],
      output: null,
    },
    {
      code: '<template><div v-if="true" /></template>',
      errors: [{ messageId: "extractCondition" }],
      output: null,
    },
    {
      code: '<template><div v-if="states[getCurrentState()]" /></template>',
      errors: [{ messageId: "extractCondition" }],
      output: null,
    },
    {
      code: '<template><div v-if="states[`${currentState}`]" /></template>',
      errors: [{ messageId: "extractCondition" }],
      output: null,
    },
    {
      code: '<template><div v-if="ready" /><div v-else-if="status === selectedStatus" /></template>',
      errors: [{ messageId: "extractCondition" }],
      output: null,
    },
    {
      code: '<template><template v-for="item in items"><div v-if="status === selectedStatus" /></template></template>',
      errors: [{ messageId: "extractCondition" }],
      output: null,
    },
    {
      code: '<template><div v-for="item in items" v-if="item.active && enabled" /></template>',
      errors: [{ messageId: "extractCondition" }],
      output: null,
    },
  ],
});

describe("parser configuration", () => {
  it("fails clearly when vue-eslint-parser is missing", () => {
    const linter = new Linter();

    assert.throws(
      () =>
        linter.verify("const visible = true", {
          plugins: {
            perd: {
              rules: {
                "no-complex-v-if": rule,
              },
            },
          },
          rules: {
            "perd/no-complex-v-if": "error",
          },
        }),
      /requires vue-eslint-parser/,
    );
  });
});
