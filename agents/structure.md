# Folder structure rules

Where code goes in `src/`. Read this before you add a file.

## Layout

```
src/
  code.ts                 Plugin sandbox entry (Figma API, no React)
  ui.tsx                  UI iframe entry; renders <App />
  contract/               Backend contract (see agents/naming.md, partly generated)
  app/
    App.tsx               Root component: calls usePluginController and lays out the shell
    screens/              One component per Screen ('home' → HomeScreen.tsx)
    layouts/              App shell: AppShell, AppSidebar, AppHeader, ActiveScreen
    components/           Reusable UI pieces used by screens
      variables/          Pieces used only by VariablesScreen
    hooks/                Custom React hooks (useThing.ts)
    utils/                Pure UI-side functions: no React, no `parent`/`window` except plugin-bridge.ts
    plugin/               Sandbox-side logic (API client, pull, push, storage); never imports React
    types/                Shared types; re-exported from types/index.ts
```

## Rules

- A screen lives in `screens/` and is rendered only by `layouts/ActiveScreen.tsx`.
- A component used by more than one screen, or large enough to stand alone, goes in `components/`. Group related components in a subfolder (`components/<area>/`) once there are three or more.
- Components used by only one screen go in `components/<screen>/` (`components/variables/` for `VariablesScreen`). Move a component up to `components/` once a second screen uses it.
- The app shell (frame, sidebar, header, screen switch) lives in `layouts/`, not in `components/`. Layouts arrange screens; they do not hold state.
- State and side effects go in `hooks/`. Logic that can be written without React goes in `utils/` so it can be unit-tested.
- `app/plugin/` runs in the Figma sandbox. UI code may import its types and pure helpers (`gateAction`), but never its Figma or network code.
- All messages to the sandbox go through `postToPlugin` in `utils/plugin-bridge.ts`. Do not call `parent.postMessage` anywhere else.
- Messages from the sandbox are received only through `usePluginMessage` (`hooks/usePluginMessage.ts`). Do not add another `window` message listener.

## File names

- Components and screens: PascalCase `.tsx`, named after the component they export (`AppSidebar.tsx` exports `AppSidebar`).
- Hooks: camelCase `use*.ts`, named exactly like the one hook they export (`useTokenModules.ts` exports `useTokenModules`).
- Everything else: kebab-case `.ts` (`project-config.ts`).
- Use named exports. `App.tsx` keeps its default export for `ui.tsx`.

## Imports

- New and edited files import from `src/` with the `@/` alias (`@/app/hooks/useLatest`). Older files still use relative imports; switch a file to `@/` when you edit its imports anyway.
- Import types with `import type`.
