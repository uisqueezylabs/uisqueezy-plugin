# Naming rules

## Interfaces

- Every interface name starts with `I` followed by PascalCase: `IActionGate`, `IPushSummary`, `INavItemProps`.
- This applies to exported and file-local interfaces, in `src/` and `__tests__/`.
- Re-export interfaces under the same `I` name. Do not alias them back to a name without `I` (`export type { IFoo as Foo }`).
- Use an interface for object shapes. Type aliases (`type`) are for unions, mapped types and function types, and do not get the `I` prefix.
- When you rename an interface, rename it everywhere it is used. Use the editor's or TypeScript's rename, not search and replace, so imports and re-exports stay correct.

## Contract files

- `src/contract/` uses the `I` prefix too. Interfaces are compile-time only, so the JSON sent to and from the backend does not change.
- `pull-payload.ts` and `push-manifest.ts` are generated, so do not rename anything in them by hand. `scripts/sync-contract.mjs` adds the `I` prefix while copying from the backend, which keeps its original names. `pnpm contract:sync` and `pnpm contract:check` both apply this step.
- `figma-collections.ts` is edited by hand. Its interfaces need the `I` prefix as well, because the generated files import them by those names.

## Before you finish

- `pnpm typecheck` passes.
- `pnpm test` passes.
