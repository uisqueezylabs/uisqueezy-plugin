# Folder structure rules

Where code goes in `src/` (UI + sandbox), and root `contract/`. Read this before you add a file.

## Layout

```
src/                      App root; alias `@/`
  main.tsx                UI iframe entry; renders <App />
  ui/                     shadcn/ui components (Button, Select, ...), import from @/ui
  code.ts                 Figma sandbox entry (no React); built to dist/code.js
  app.tsx                 Root component: providers + AppRouter
  routes/                 React Router (memory history): RoutePaths, APP_ROUTES, AppRouter, RootLayout
    screens/              One route component per screen (`home-route.tsx`): reads usePlugin(), renders the screen
  screens/                One folder per screen
    variables/
      variables-screen.tsx  The screen component
      components/           Components used only by this screen
        index.ts            Barrel: what the screen imports
        color/              A group of related components, with its own index.ts
      hooks/                Hooks used only by this screen (useVariablesScreen.ts)
      utils/                Pure functions used only by this screen
      types/                Types of this screen, one file per subject, index.ts barrel
  layouts/                App shell: AppShell, AppSidebar, AppHeader, DevModeShell
  components/             Reusable, screen-independent UI (buttons, icons, nav items)
  hooks/                  Global hooks used across the app (usePluginController, usePluginMessage)
  utils/                  Global pure helpers (`@/utils`); NestJS-style domains + static classes; no React, no `parent`/`window` except messaging/
    string/, search/, color/, date/
    tokens/               TokenResponse, TokenModuleCache + interfaces/
    collections/          CollectionPicker
    config/               ProjectConfig
    messaging/            PluginBridge (UI → sandbox)
  types/                  App-wide types (`@/types`); NestJS-style domain folders + interfaces/
    ui/                   Screen, StatusType, NoticeTone, IStatItem
    config/               session, project, capabilities, stored/runtime config
    tokens/               Variables-screen token payload shapes
    collections/          Figma variable collection summary/detail/token
    messages/             UI↔sandbox wire messages (by host responsibility + to-ui / to-plugin)
  shared/                 UI + sandbox: types and pure helpers only (`@/shared`); NestJS-style like sandbox
    permissions/          action.gate, interfaces/
    pull/                 pull.report, interfaces/
    push/                 push.defaults, interfaces/
    messages/             sync-result.text
  api/                    HTTP/session layer (`@/api`); NestJS domains; sandbox-only — see agents/api-layer.md
    http/, errors/, session/, client/, auth/  (+ domain interfaces/; types/ compat barrel)
  sandbox/                Figma sandbox domains (OOP); alias `@sandbox/` → src/sandbox
    host/, env/, storage/, figma/, pull/, push/
contract/                 Backend wire contract at repo root (partly generated); alias `@contract`
    collections/          Hand-edited figmaCollections snapshot (interfaces/)
    pull/                 Generated pull-payload.ts + schema
    push/                 Generated push-manifest.ts + push/ack schemas
    __fixtures__/         Generated JSON fixtures (do not move)
```

## Rules

- Each screen has its own folder, `screens/<screen>/`, with `<name>-screen.tsx` at its root. It is rendered only by its route component in `routes/screens/`; the route table is `routes/app-routes.tsx` and paths come from `RoutePaths`, never a string literal.
- Code that only one screen uses stays inside that screen's folder: components in `screens/<screen>/components/`, hooks in `screens/<screen>/hooks/`, pure functions in `screens/<screen>/utils/`, types in `screens/<screen>/types/`. Create these subfolders only when the screen needs them.
- `src/components/` holds only reusable, screen-independent components (a button, an icon, a nav item). Do not put screen-specific components there.
- `src/hooks/` holds only global hooks: app state, sandbox messaging and generic helpers (`useLatest`, `useCopyToClipboard`). A hook that serves one screen goes in that screen's `hooks/`.
- Move code up from a screen folder to `src/components/`, `src/hooks/` or `src/utils/` only when a second screen needs it. Never import from another screen's folder.
- The app shell (frame, sidebar, header, screen switch) lives in `layouts/`, not in `components/`. Layouts arrange screens; they do not hold state.
- State and side effects go in hooks. Logic that can be written without React goes in a `utils/` folder so it can be unit-tested.
- `src/shared/` is the only sync surface the UI may import (`@/shared`): `ActionGate`, `PullReport`, push/pull report types, sync messages. It must not import `sandbox` or `api`.
- `src/sandbox/` and `src/code.ts` run in the Figma sandbox (`@sandbox/`). UI must never import them (Biome `noRestrictedImports`). New Figma/network/storage code goes under `sandbox/`.
- `src/api/` runs only in the sandbox. Only `src/code.ts` / `src/sandbox/` import it; UI code never imports `@/api` and never calls `fetch` (see agents/api-layer.md). See also `agents/plugin-architecture.md`.
- In `shared/`, `sandbox/`, `types/`, `utils/`, and `api/` domain folders: the class file exports only the class (plus an optional singleton next to it). Public `I*` / `type` aliases live in a subject folder (`interfaces/`) with `index.ts` when the domain has several subjects. The domain `index.ts` re-exports the public API (and may keep free-function / constant aliases for callers). File-local private helper interfaces may stay in the class file. Do not put user-facing strings in a free-standing `constants.ts`.
- `sandbox/`, `shared/`, `types/`, `utils/`, and `api/` use a NestJS-style module layout: dotted role suffixes (`*.service.ts`, `*.host.ts`, `*.store.ts`, `*.gate.ts`, `*.report.ts`, `*.defaults.ts`, `*.text.ts`, `*.guard.ts`, `*.format.ts`, `*.query.ts`, `*.bridge.ts`, `*.config.ts`, `*.cache.ts`, `*.picker.ts`, `*.transport.ts`, `*.factory.ts`, `*.envelope.ts`, `*.client.ts`, `*.manager.ts`, `*.flow.ts`, `*.error.ts`, `*.mapper.ts`, `*.source.ts`, `*.applier.ts`, `*.reader.ts`, `*.messenger.ts`, `*.env.ts`, `*.coordinator.ts`, `*.router.ts`, `*.reporter.ts`) and role folders when a domain has several concerns (`collector/`, `appliers/`, `guards/`, `mappers/`, `reviewers/`, `codecs/`, `stores/`, `providers/`, `interfaces/`, `services/`, `routers/`, `errors/`, `messengers/`). `types/` is interfaces-only; `utils/` holds static helper classes with barrel aliases; `api/` holds HTTP/session classes with constants on the owner (`HttpTransport.DEFAULT_TIMEOUT_MS`, `SessionManager.RETRY_WINDOW_MS`, `DeviceLoginFlow.MESSAGES`, `ApiClient.VERSION_HEADER`, `NetworkError.MESSAGE`, `ReauthRequiredError.SESSION_ENDED`). Keep one-liner free `constants.ts` / `messages.ts` only when shared by multiple consumers; otherwise co-locate on the owning class (`ActionGate.READ_ONLY_MESSAGE`, `PullReport.MAX_ITEMS`, `PushDefaults`, `SyncResultText`, `ProjectConfig.EMPTY`, `TokenModuleCache.TTL_MS`). `PluginHost` stays a thin boot/orchestrator; business flows live in `host/services/` and message dispatch in `host/routers/`.

- All messages to the sandbox go through `postToPlugin` / `PluginBridge` in `utils/messaging/`. Do not call `parent.postMessage` anywhere else.
- Messages from the sandbox are received only through `usePluginMessage` (`hooks/usePluginMessage.ts`). Do not add another `window` message listener.

## Component folders and barrels

- Two or more components that belong to one part of a screen (color swatches, the sidebar, the token table, the push review) go in a subfolder of `components/` named after that part: `screens/variables/components/color/`, `screens/collections/components/sidebar/`.
- A component used by several groups, or by the screen and a group, stays at the `components/` root (`variable-group.tsx`, `collections-empty-state.tsx`). Do not create a folder for a single component.
- Every `components/` folder and every group folder has an `index.ts` barrel. It re-exports, with relative paths, only what is used outside that folder (`export { ColorsSection } from './colors-section'`). Components used only inside the folder stay out of the barrel.
- Import a folder through its barrel from outside it: the screen imports `@/screens/variables/components`, `variables-content.tsx` imports `@/screens/variables/components/color`.
- Inside a folder, import siblings by their file path (`@/screens/variables/components/color/color-group`), never through the folder's own barrel or a parent barrel, so no import cycles appear.
- A group that uses a shared component at the `components/` root (`section-label.tsx`) imports it by its file path, not through the root barrel.
- Constants shared by a group's components (`TOKEN_GRID_COLUMNS`) go in a kebab-case `.ts` file in that group folder.

## Hook, utils and types barrels

- Every `hooks/`, `utils/` and `types/` folder, in `src/` and in each screen, has an `index.ts` barrel. Unlike a component barrel it re-exports the whole public API of every file in the folder (`export { useSyncState } from './useSyncState'`, `export type { ModuleCache } from './module-cache'`).
- When you add a hook, a utils file or an exported function to one of these folders, add it to the folder's `index.ts` in the same change.
- Code outside the folder imports through the barrel: `import { matchesQuery, plural } from '@/utils'`, `import { useVariablesScreen } from '@/screens/variables/hooks'`. Merge imports from one barrel into one statement (plus one `import type` if needed).
- Files inside the folder import each other by file path (`usePluginController` imports `@/hooks/useSyncState`), never through their own barrel.
- Specs import the file they test by its file path, so each spec mirrors one source file.

## Global or screen utils

- Before adding a function to `screens/<screen>/utils/`, check `src/utils/`. Use the global function if one exists; do not copy it.
- A function that knows nothing about the screen's data or labels goes in `src/utils/<domain>/` even if only one screen uses it today: text search (`SearchQuery` / `matchesQuery`), string helpers (`StringText`), colors (`ColorGuard` / `isHexColor`), date formatting (`DateFormat` / `formatShortDateTime`).
- `screens/<screen>/utils/` keeps only what depends on that screen: its tables (`COLOR_GROUPS`, `MODULE_LABELS`), and functions built on its types or wording (`buildCollections`, `filterCollectionTokens`, `formatPulledAt`). These call the global helpers instead of reimplementing them.
- A global function gets its spec in `__tests__/utils/`; when you move a function up, move its tests with it.

## Screen types

- A screen's types live in `screens/<screen>/types/`, split by subject into kebab-case files (`variables/types/color.ts`, `home/types/push-notice.ts`), with an `index.ts` barrel that re-exports them with `export type`. Do not keep a single `types.ts` file.
- Import a screen's types through the barrel (`@/screens/variables/types`). Files inside `types/` import each other by file path.
- A type that is not about the screen (a label/value row, a notice tone) goes in `src/types/<domain>/` (same NestJS subject layout as `shared/` / `sandbox/`: domain folder, `interfaces/` one file per subject, domain `index.ts`, root `types/index.ts` barrel). Check there before adding one to a screen. Move a screen type up when a second screen needs the same shape. Wire messages live under `types/messages/interfaces/` by responsibility (`auth`, `sync`, `pull`, `tokens`, `collections`, `config`, `shell`) plus `to-ui` / `to-plugin` unions.

## File names

- Every `.tsx` file is kebab-case, named after the component it exports: `app-sidebar.tsx` exports `AppSidebar`, `variables-screen.tsx` exports `VariablesScreen`. The component itself stays PascalCase. No PascalCase or camelCase `.tsx` file names.
- Renaming a file only by letter case (`Icons.tsx` → `icons.tsx`) is not seen by git on Windows. Use `git mv` for it, or move through a temporary name.
- Hooks: camelCase `use*.ts`, named exactly like the one hook they export (`useTokenModules.ts` exports `useTokenModules`).
- Everything else: kebab-case `.ts` (`project-config.ts`).
- Use named exports. `app.tsx` keeps its default export for `main.tsx`.

## Imports

- Import across folders with the aliases: `@/` for `src/` (`@/hooks`, `@/shared`), `@sandbox/` for `src/sandbox/`, `@contract` for `contract/`. Relative imports are only for files in the same folder tree (inside `sandbox/` or `contract/`, and barrels).
- UI may import `@/shared` and `@contract` types. Sandbox may import `@/shared`, `@/api`, `@/types`, and `@contract`. `shared` imports neither `sandbox` nor `api`.
- Import types with `import type`.
