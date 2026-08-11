# Require reference-only Vue conditions (`perd/no-complex-v-if`)

Complex template conditions hide intent and make templates harder to scan. This rule requires `v-if` and `v-else-if` to reference a value whose name explains the condition.

## Rule details

The following expressions are valid:

```vue
<div v-if="isVisible" />
<div v-if="user.isAdmin" />
<div v-if="account?.permissions?.admin" />
<div v-if="states[currentState]" />
<div v-if="items[0]" />
```

A reference may start with an identifier or `this`, continue through member or optional-chain access, and use another reference or a primitive literal as a computed key.

The following expressions are invalid:

```vue
<div v-if="status === 'active'" />
<div v-if="!isVisible" />
<div v-if="isReady && hasAccess" />
<div v-if="canShow()" />
<div v-if="items.length > 0" />
<div v-if="condition ? first : second" />
<div v-if="states[getCurrentState()]" />
<div v-if="count + 1" />
<div v-if="true" />
```

Even negation is intentionally invalid: the rule enforces references, not generally short expressions.

The rule ignores `v-else`, `v-show`, bindings, event handlers, interpolations, and every directive other than `v-if` and `v-else-if`.

## Template-local variables

A complex expression is allowed when it actually references a variable introduced by an ancestor `v-for` or scoped slot. Such an expression cannot always be moved directly to a component-level computed value.

```vue
<template v-for="item in items">
  <div v-if="item.status === selectedStatus" />
</template>

<UserCard v-slot="{ user }">
  <div v-if="user.active && canManage" />
</UserCard>
```

Being nested under `v-for` is not enough. The condition must reference its local variable:

```vue
<template v-for="item in items">
  <div v-if="status === selectedStatus" />
</template>
```

A variable declared by `v-for` on the same element is not available to that element's `v-if` and does not create an exception.

## Autofix

This rule has no autofix or editor suggestions. It cannot safely infer the name or location of a new computed value.

## Parser requirement

Use `vue-eslint-parser`, either through `perd.configs.recommended` or your own flat config. Enabling the rule with another parser produces a configuration error.
