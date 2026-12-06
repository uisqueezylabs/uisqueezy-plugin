# Folder structure rules

Where code goes in `src/`, `plugin/` and `contract/`. Read this before you add a file.

## Layout

```
src/                      UI app (runs in the plugin iframe); alias `@/`
  ui.tsx                  UI iframe entry; renders <App />
  app.tsx                 Root component: calls usePluginController and lays out the shell
  screens/                One folder per screen
    variables/
      variables-screen.tsx  The screen component
      components/           Components used only by this screen
        index.ts            Barrel: what the screen imports
        color/              A group of related components, with its own index.ts
      hooks/                Hooks used only by this screen (useVariablesScreen.ts)
      utils/                Pure functions used only by this screen
      types/                Types of this screen, one file per subject, index.ts barrel
  layouts/                App shell: AppShell, AppSidebar, AppHeader, ActiveScreen
  components/             Reusable, screen-independent UI (buttons, icons, nav items)
  hooks/                  Global hooks used across the app (usePluginController, usePluginMessage)
  utils/                  Global pure functions (search, string, color, date): no React, no `parent`/`window` except plugin-bridge.ts
  types/                  App-wide and reusable types (ui.ts: IStatItem, NoticeTone); re-exported from types/index.ts
  api/                    API and HTTP layer (classes); runs only in the sandbox, see agents/api-layer.md
plugin/                   Figma sandbox side; alias `@plugin/`
  code.ts                 Sandbox entry (Figma API, no React); built to dist/code.js
  push/, pull.ts …        Figma-side logic: pull, push, storage, permissions; never imports React
contract/                 Backend contract (see agents/naming.md, partly generated); alias `@contract`
```

## Rules

- Each screen has its own folder, `screens/<screen>/`, with `<name>-screen.tsx` at its root. It is rendered only by `layouts/active-screen.tsx`.
- Code that only one screen uses stays inside that screen's folder: components in `screens/<screen>/components/`, hooks in `screens/<screen>/hooks/`, pure functions in `screens/<screen>/utils/`, types in `screens/<screen>/types/`. Create these subfolders only when the screen needs them.
- `src/components/` holds only reusable, screen-independent components (a button, an icon, a nav item). Do not put screen-specific components there.
- `src/hooks/` holds only global hooks: app state, sandbox messaging and generic helpers (`useLatest`, `useCopyToClipboard`). A hook that serves one screen goes in that screen's `hooks/`.
- Move code up from a screen folder to `src/components/`, `src/hooks/` or `src/utils/` only when a second screen needs it. Never import from another screen's folder.
- The app shell (frame, sidebar, header, screen switch) lives in `layouts/`, not in `components/`. Layouts arrange screens; they do not hold state.
- State and side effects go in hooks. Logic that can be written without React goes in a `utils/` folder so it can be unit-tested.
- `plugin/` runs in the Figma sandbox. UI code may import its types and pure helpers (`gateAction`), but never its Figma or network code.
- `src/api/` is the only code in `src/` that runs in the sandbox. Only `plugin/` imports it; UI code never imports `@/api` and never calls `fetch` (see agents/api-layer.md).
- All messages to the sandbox go through `postToPlugin` in `utils/plugin-bridge.ts`. Do not call `parent.postMessage` anywhere else.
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
- A function that knows nothing about the screen's data or labels goes in `src/utils/` even if only one screen uses it today: text search (`matchesQuery` in `search.ts`), string helpers (`capitalize` in `string.ts`), colors (`isHexColor` in `color.ts`), date formatting (`formatShortDateTime` in `date.ts`).
- `screens/<screen>/utils/` keeps only what depends on that screen: its tables (`COLOR_GROUPS`, `MODULE_LABELS`), and functions built on its types or wording (`buildCollections`, `filterCollectionTokens`, `formatPulledAt`). These call the global helpers instead of reimplementing them.
- A global function gets its spec in `__tests__/utils/`; when you move a function up, move its tests with it.

## Screen types

- A screen's types live in `screens/<screen>/types/`, split by subject into kebab-case files (`variables/types/color.ts`, `home/types/push-notice.ts`), with an `index.ts` barrel that re-exports them with `export type`. Do not keep a single `types.ts` file.
- Import a screen's types through the barrel (`@/screens/variables/types`). Files inside `types/` import each other by file path.
- A type that is not about the screen (a label/value row, a notice tone) goes in `src/types/` and is exported from `src/types/index.ts`; check there before adding one to a screen. Move a screen type up when a second screen needs the same shape.

## File names

- Every `.tsx` file is kebab-case, named after the component it exports: `app-sidebar.tsx` exports `AppSidebar`, `variables-screen.tsx` exports `VariablesScreen`. The component itself stays PascalCase. No PascalCase or camelCase `.tsx` file names.
- Renaming a file only by letter case (`Icons.tsx` → `icons.tsx`) is not seen by git on Windows. Use `git mv` for it, or move through a temporary name.
- Hooks: camelCase `use*.ts`, named exactly like the one hook they export (`useTokenModules.ts` exports `useTokenModules`).
- Everything else: kebab-case `.ts` (`project-config.ts`).
- Use named exports. `app.tsx` keeps its default export for `ui.tsx`.

## Imports

- Import across folders with the aliases: `@/` for `src/` (`@/hooks`), `@plugin/` for `plugin/` (`@plugin/permissions`), `@contract` for `contract/`. Relative imports are only for files in the same folder tree (inside `plugin/` or `contract/`, and barrels).
- `src/` may import types and pure helpers from `plugin/` and `contract/`. `plugin/` may import shared types from `@/types` and the API layer from `@/api`, but nothing else from `src/`.
- Import types with `import type`.
