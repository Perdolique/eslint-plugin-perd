# eslint-plugin-perd

Strict Vue template lint rules for keeping conditions readable.

## Requirements

- ESLint 10 with flat config
- Node.js 24.12.0 or newer
- Vue 3

The package is ESM-only. It does not provide eslintrc or CommonJS compatibility.

## Installation

```sh
pnpm add -D eslint-plugin-perd eslint
```

## Configuration

Add the recommended flat config to `eslint.config.js`:

```js
import { defineConfig } from "eslint/config";
import perd from "eslint-plugin-perd";

export default defineConfig([...perd.configs.recommended]);
```

The preset applies only to `**/*.vue`, configures `vue-eslint-parser`, registers the plugin as `perd`, and enables `perd/no-complex-v-if` as an error.

### TypeScript SFCs

Keep your TypeScript parser in a later Vue config entry. The plugin intentionally does not choose a script parser for every consumer.

```js
import typescriptParser from "@typescript-eslint/parser";
import { defineConfig } from "eslint/config";
import perd from "eslint-plugin-perd";

export default defineConfig([
  ...perd.configs.recommended,
  {
    files: ["**/*.vue"],
    languageOptions: {
      parserOptions: {
        parser: typescriptParser,
      },
    },
  },
]);
```

## Rules

| Rule                                                    | Description                                                           |
| ------------------------------------------------------- | --------------------------------------------------------------------- |
| [`perd/no-complex-v-if`](docs/rules/no-complex-v-if.md) | Require `v-if` and `v-else-if` conditions to contain only references. |

The rule has no autofix or editor suggestions because a safe computed property name and placement cannot be inferred.

## Oxlint

This package is an ESLint plugin. It cannot be loaded as an Oxlint JavaScript plugin.

## License

[The Unlicense](LICENSE)
