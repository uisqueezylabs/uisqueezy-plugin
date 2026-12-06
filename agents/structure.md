# Folder structure rules

Where code goes in `src/`. Read this before you add a file.

## Layout

```
src/
  code.ts                 Plugin sandbox entry (Figma API, no React)
  ui.tsx                  UI iframe entry; renders <App />
  contract/               Backend contract (see agents/naming.md, partly generated)
  app/
    app.tsx               Root component: calls usePluginController and lays out the shell
    screens/              One folder per Screen
      variables/
        variables-screen.tsx  The screen component
        components/           Components used only by this screen
        hooks/                Hooks used only by this screen (useVariablesScreen.ts)
        utils/                Pure functions used only by this screen
        types.ts              Types shared by this screen's files
    layouts/              App shell: AppShell, AppSidebar, AppHeader, ActiveScreen
    components/           Reusable, screen-independent UI (buttons, icons, nav items)
    hooks/                Global hooks used across the app (usePluginController, usePluginMessage)
    utils/                Global pure functions: no React, no `parent`/`window` except plugin-bridge.ts
    plugin/               Sandbox-side logic (API client, pull, push, storage); never imports React
    types/                Shared types; re-exported from types/index.ts
```

## Rules

- Each screen has its own folder, `screens/<screen>/`, with `<name>-screen.tsx` at its root. It is rendered only by `layouts/active-screen.tsx`.
- Code that only one screen uses stays inside that screen's folder: components in `screens/<screen>/components/`, hooks in `screens/<screen>/hooks/`, pure functions in `screens/<screen>/utils/`, types in `screens/<screen>/types.ts`. Create these subfolders only when the screen needs them.
- `app/components/` holds only reusable, screen-independent components (a button, an icon, a nav item). Do not put screen-specific components there.
- `app/hooks/` holds only global hooks: app state, sandbox messaging and generic helpers (`useLatest`, `useCopyToClipboard`). A hook that serves one screen goes in that screen's `hooks/`.
- Move code up from a screen folder to `app/components/`, `app/hooks/` or `app/utils/` only when a second screen needs it. Never import from another screen's folder.
- Screens still flat in `screens/` (`home-screen.tsx`, `collections-screen.tsx`, `settings-screen.tsx`) move into their own folders when they are next refactored, together with the components in `app/components/` that only they use.
- The app shell (frame, sidebar, header, screen switch) lives in `layouts/`, not in `components/`. Layouts arrange screens; they do not hold state.
- State and side effects go in hooks. Logic that can be written without React goes in a `utils/` folder so it can be unit-tested.
- `app/plugin/` runs in the Figma sandbox. UI code may import its types and pure helpers (`gateAction`), but never its Figma or network code.
- All messages to the sandbox go through `postToPlugin` in `utils/plugin-bridge.ts`. Do not call `parent.postMessage` anywhere else.
- Messages from the sandbox are received only through `usePluginMessage` (`hooks/usePluginMessage.ts`). Do not add another `window` message listener.

## File names

- Every `.tsx` file is kebab-case, named after the component it exports: `app-sidebar.tsx` exports `AppSidebar`, `variables-screen.tsx` exports `VariablesScreen`. The component itself stays PascalCase. No PascalCase or camelCase `.tsx` file names.
- Renaming a file only by letter case (`Icons.tsx` → `icons.tsx`) is not seen by git on Windows. Use `git mv` for it, or move through a temporary name.
- Hooks: camelCase `use*.ts`, named exactly like the one hook they export (`useTokenModules.ts` exports `useTokenModules`).
- Everything else: kebab-case `.ts` (`project-config.ts`).
- Use named exports. `app.tsx` keeps its default export for `ui.tsx`.

## Imports

- New and edited files import from `src/` with the `@/` alias (`@/app/hooks/useLatest`). Older files still use relative imports; switch a file to `@/` when you edit its imports anyway.
- Import types with `import type`.
