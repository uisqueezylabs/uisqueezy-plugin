# Plugin and contract architecture (sandbox)

Plan for the Figma sandbox and shared sync surface. Read this before moving sandbox files or changing the UI↔sandbox boundary.

## Dual runtime

Figma runs **two JavaScript worlds**:

| Runtime        | Bundle         | Entry          | May use                                                        |
| -------------- | -------------- | -------------- | -------------------------------------------------------------- |
| Main / sandbox | `dist/code.js` | `src/code.ts`  | `figma.*`, `clientStorage`, network (`manifest.networkAccess`) |
| UI iframe      | `dist/ui.html` | `src/main.tsx` | DOM, React, `parent.postMessage` only                          |

`contract/` stays at the repo root: it is a **partly generated mirror** of the private UISqueezy backend contract (`pnpm contract:sync`, maintainers only), shared by sandbox + tests, not owned by the UI.

## Layout

```
src/
  main.tsx               UI iframe entry
  code.ts                Thin sandbox entry → PluginHost.start()
  types/                 App-wide shapes (@/types); NestJS domains + interfaces/
    ui/, config/, tokens/, collections/, messages/
  utils/                 UI pure helpers (@/utils); NestJS domains + static classes
    string/, search/, color/, date/, tokens/, collections/, config/, messaging/
  shared/                UI + sandbox: types and pure helpers ONLY (@/shared); NestJS-style
    permissions/         action.gate + interfaces/
    pull/                pull.report + interfaces/
    push/                push.defaults + interfaces/
    messages/            sync-result.text (SyncResultText)
  api/                   HTTP/session (sandbox-only); NestJS domains + interfaces/
    http/, errors/, session/, client/, auth/
  sandbox/               Figma domains; alias @sandbox → src/sandbox (NestJS-style modules)
    host/                plugin.host (thin), host.context, services/, routers/, errors/, messengers/, stores/, interfaces/
    storage/             config.store
    env/                 plugin.env
    figma/               shared pluginData schema (constants + PullFormatReader)
    pull/                pull.service, collector/, guards/, mappers/, providers/, interfaces/
    push/                push.service, appliers/, reviewers/, codecs/, stores/, providers/, interfaces/
contract/                KEEP at repo root (domains: collections/, pull/, push/, __fixtures__/)
```

Webpack: `code: './src/code.ts'`, aliases `@sandbox` → `src/sandbox`, `@/` → `src`, `@contract` → `contract`.

## Import rules

- **UI** (`screens/`, `hooks/`, `layouts/`, `components/`, `utils/`, `types/`): `@/shared` (+ `@contract` types if needed). Never `@sandbox` / `@/api`. Enforced by Biome `noRestrictedImports`.
- **Sandbox**: `@sandbox/*`, `@/api`, `@/shared`, `@contract`, `@/types`.
- **shared**: never imports `sandbox` or `api`.

## OOP conventions (same as `agents/api-layer.md`)

- One class per file. `sandbox/` domains use NestJS dotted role suffixes (`*.service.ts`, `*.host.ts`, `*.store.ts`, `*.guard.ts`, …) and role folders where a domain has several concerns.
- Stateful classes take dependencies in the constructor (`private readonly`).
- Stateless helpers are `static` methods on a domain class (`ActionGate.forAction`, `PullReport.summarize`).
- Public classes implement an `I*` interface when other code depends on them.
- Inject Figma/API seams (`IPushFigmaApi`, `IVariableSource`, `ISessionStore`) for tests.
- Do **not** wrap `@contract` DTOs in classes; wire JSON shapes stay interfaces.
- Per domain folder: `<class>.ts` (class only), `types.ts` (public interfaces/aliases), `constants.ts` (limits/keys/defaults), `messages.ts` (user-facing strings). Exported types and constants do not live in the class file.

## Contract rules

- Do **not** move `contract/` under `src/`.
- Do **not** hand-edit generated `push-manifest.ts` / `pull-payload.ts`.
- Prefer importing `FIGMA_*_SCHEMA_VERSION` instead of hardcoding `2` in sandbox code.
- Deduplicate local pull payload types against `@contract` where safe.

## Phases

| Phase            | Goal                                                          | Status            |
| ---------------- | ------------------------------------------------------------- | ----------------- |
| 0–5              | OOP extraction + move into `src/plugin`                       | Done (historical) |
| A–D              | Domain folders, PluginHost, drop free-function shims          | Done              |
| shared + sandbox | UI-safe surface in `src/shared/`; rename `plugin` → `sandbox` | Done              |

Domain packaging detail: [plugin-domain-layout.md](plugin-domain-layout.md).

Each change must leave `pnpm typecheck`, `pnpm test`, and `pnpm lint` (errors) green.

## Out of scope

- Changing push/pull wire formats or ack protocol
- Merging UI and sandbox bundles
- Rewriting React screens beyond import path updates
- Publishing `contract/` as a separate npm package
