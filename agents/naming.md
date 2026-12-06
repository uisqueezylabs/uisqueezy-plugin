# Naming rules

## Interfaces

- Every interface name starts with `I` followed by PascalCase: `IActionGate`, `IPushSummary`, `INavItemProps`.
- This applies to exported and file-local interfaces, in `src/` and `__tests__/`.
- Re-export interfaces under the same `I` name. Do not alias them back to a name without `I` (`export type { IFoo as Foo }`).
- Use an interface for object shapes. Type aliases (`type`) are for unions, mapped types and function types, and do not get the `I` prefix.
- When you rename an interface, rename it everywhere it is used. Use the editor's or TypeScript's rename, not search and replace, so imports and re-exports stay correct.

## Contract files

- `contract/` uses the `I` prefix too. Interfaces are compile-time only, so the JSON sent to and from the backend does not change. Do **not** wrap contract DTOs in classes.
- Generated files live under domain folders: `contract/pull/pull-payload.ts`, `contract/push/push-manifest.ts` (plus matching `*.schema.json`). Do not rename symbols in them by hand. `scripts/sync-contract.mjs` copies from the backend into those paths and adds the `I` prefix. `pnpm contract:sync` and `pnpm contract:check` both apply this step.
- `contract/collections/` is edited by hand (`interfaces/` subjects). Its interfaces need the `I` prefix, because the generated pull payload imports them by those names.
- Fixtures stay in `contract/__fixtures__/` (written by sync; do not move).

## Before you finish

- `pnpm typecheck` passes.
- `pnpm test` passes.
