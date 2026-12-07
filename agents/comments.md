# Comment rules

Code should explain itself through names and structure. Comments are the exception.

## When to comment

Add a comment only when the code cannot say it and a reader would otherwise get it wrong:

- A rule from outside the code: backend behaviour, the Figma API, a contract, a plan limit.
- A non-obvious ordering or constraint, such as "write both tokens in one call".
- A workaround, with the reason it exists.
- A public type, constant or function whose purpose is not clear from its name.

Do not comment:

- What the next line does, or anything the names already say.
- Section dividers or banners (`// ─── Colors ───`), and JSX labels (`{/* Header */}`).
- History ("the old approach skipped these…"), removed code, or TODOs without an owner.
- UI layout descriptions; the component shows them.

## Format: TSDoc only

- Every comment is a TSDoc block (`/** … */`) on the declaration it explains: a function, class, interface, type, constant or property.
- Do not use `//` or `/* */` comments in function bodies. When a line in a body needs a reason, put it in the TSDoc of the enclosing function.
- One sentence when that is enough. Use `@param`, `@returns`, `@throws` or `@deprecated` only when they add something the signature does not.
- Link related code with `{@link name}`.
- Write comments in English, like the rest of the code.

## Exceptions

- The copyright header at the top of each file stays as it is (block form, `UISqueezy Inc.`):

  ```
  /*
   * -----------------------------------------------------------------
   * Copyright © 2026 UISqueezy Inc.
   * Licensed under the MIT License. See LICENSE in the project root.
   * -----------------------------------------------------------------
   */
  ```
- `/// <reference …>` directives and tool directives (`// @ts-expect-error`, `// eslint-disable-next-line`) are allowed. Give a short reason after the directive.
- Generated files (`contract/pull/pull-payload.ts`, `contract/push/push-manifest.ts`) are not edited by hand. Change the backend contract and run `pnpm contract:sync`. The sync adds the `I` prefix to interfaces (see agents/naming.md).

## Before you finish

- Comments you added follow these rules.
- Remove comments that went stale because of your change.
