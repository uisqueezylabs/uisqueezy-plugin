# Testing rules

Rules for where tests live and how they are written in this plugin. Follow them for every new or moved test.

## Location

- All tests live under the root `__tests__/` folder. Never put a `*.spec.ts` file or a test helper inside `src/`.
- `__tests__/` mirrors the `src/` tree. A test for `src/<path>/<name>.ts` goes in `__tests__/<path>/<name>.spec.ts`.
  - `src/app/plugin/push/review.ts` → `__tests__/app/plugin/push/review.spec.ts`
  - `src/contract/push-manifest.ts` → `__tests__/contract/push-manifest.spec.ts`
- When a source file is moved or renamed, move or rename its spec to match.
- One spec file per source module. When a spec grows too large, split it by behaviour with a suffix that stays next to the original, such as `push.ack.spec.ts`.

## Helpers and fixtures

- Shared fakes, builders and validators go in `__tests__/helpers/` (`fake-api.ts`, `fake-figma.ts`, `contract-validators.ts`). Reuse them before you write a new fake.
- Helpers are not tests: they must not end in `.spec.ts`.
- Contract fixtures stay in `src/contract/__fixtures__/`. `pnpm contract:sync` writes them there, so do not copy or move them. Import them from the spec.
- Fixtures that only one spec uses can sit next to that spec in a `__fixtures__/` folder under `__tests__/`.

## Imports

- Import the code under test with the `@/` alias, which points to `src/`: `import { loadConfig } from '@/app/plugin/storage'`.
- Import helpers with the `@tests/` alias, which points to `__tests__/`: `import { session } from '@tests/helpers/fake-api'`.
- Do not use long relative paths such as `../../../src/...`.
- Never import from one spec file into another.

## Naming and style

- File names match the source file (kebab-case for modules, camelCase for hooks such as `useSyncState.spec.ts`) and end in `.spec.ts`. `vitest.config.ts` only picks up `__tests__/**/*.spec.ts`, so any other suffix is silently skipped.
- Start each file with the repository's copyright header.
- Use `describe` with the module or function name, and `it` with the expected behaviour in plain words.
- Tests run in a Node environment. Hook specs (under `__tests__/app/hooks/` and `__tests__/app/screens/<screen>/hooks/`) opt into `happy-dom` with a `/** @vitest-environment happy-dom */` docblock after the header (see agents/react-hooks.md). The Figma sandbox is not simulated, so use the fakes in `helpers/` instead of real globals.

## Config

- `vitest.config.ts`: `environment: 'node'`, `include: ['__tests__/**/*.spec.ts']`.
- `tsconfig.json` builds only `src/` and defines the `@/*` alias. `tsconfig.test.json` type-checks both `src/` and `__tests__/` (`rootDir: "."`) and adds `@tests/*`.
- `__tests__/tsconfig.json` only extends `tsconfig.test.json`, so editors resolve `@/` and `@tests/` in spec files.
- Aliases are defined in three places and must stay in sync: `tsconfig*.json` `paths`, `vitest.config.ts` `resolve.alias`, and `webpack.config.js` `resolve.alias` (`@/` only).
- If you add a new top-level test area, check that both configs still cover it.

## Before you finish

- `pnpm test` passes.
- `pnpm typecheck` passes.
