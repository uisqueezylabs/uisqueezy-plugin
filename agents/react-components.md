# React component rules

How to write components and screens in `src/`. See agents/structure.md for where they go and agents/react-hooks.md for state.

## Shape

- Function components only, as named exports: `export function AppHeader(props: IAppHeaderProps)`.
- Props are an interface named `I<Component>Props` declared above the component (agents/naming.md). Destructure props in the signature.
- Start the file with the copyright header, then `import React from 'react'`; the build uses the classic JSX runtime (`"jsx": "react"`), so React must be in scope.
- Constants that do not depend on props (titles, option lists) live at module level, not inside the component.

## Responsibilities

- Components render and report user intent through `on*` callbacks (`onNavigate`, `onSelectCollection`). They do not post messages to the plugin or own app-wide state.
- Local UI state (an open/closed section, a search query, a tab) stays in the component with `useState`.
- App-wide state and every plugin round trip live in hooks (`usePluginController` and the domain hooks it composes). Screens get data and callbacks through props.
- A screen with its own state gets a `use<Name>Screen` hook in `screens/<screen>/hooks/` (`useVariablesScreen`). The screen component calls it and passes the result to its child components; it holds no `useState` of its own.
- Types shared by a screen's files (`ICollectionNavItem`, `ColorViewMode`) live in `screens/<screen>/types/` (agents/structure.md, "Screen types"), not in a component file, so siblings do not import types from each other. App-wide types stay in `src/types/`.
- Configuration tables (`COLOR_GROUPS`, `SCALE_COLLECTIONS`) and data shaping (`buildCollections`, filters) live in `screens/<screen>/utils/`, not in components. Generic helpers they use (`matchesQuery`, `capitalize`) live in `src/utils/` (agents/structure.md, "Global or screen utils").
- Group related components in a `components/` subfolder with an `index.ts` barrel (agents/structure.md, "Component folders and barrels").
- Keep a component under about 200 lines. When it grows, extract a child component or move logic to a hook or `utils/`.
- Do not add logic to `app.tsx`. It renders the providers and `AppRouter` and nothing else.

## Props and callbacks

- Name callbacks for the intent (`onSync`, `onRemoveProject`), not the DOM event.
- Pass the smallest props a component needs. Only route components (`src/routes/screens/`) read the whole `PluginController`, with `usePlugin()`, and map it to screen props. Screens never call `usePlugin()`.
- Avoid inline object literals for big prop groups; build them in the hook instead.

## Styling

- Controls (buttons, selects, inputs, checkboxes, popovers, tooltips, badges, cards) come from the shadcn/ui components in `src/ui` (`@/ui`), styled with Tailwind classes. Add a missing one in `src/ui` in shadcn style (`components.json`), never a hand-made control in a screen.
- Full pages (Home, Settings) use the web app's page frame from `src/components/page` (`@/components/page`): `PageFrame`, `PageHeader`, `PageSection`, `SettingRow`, `AreaCard`. New page-style screens reuse them instead of their own section labels or cards.
- UI text comes from `src/i18n` (i18next + react-i18next). Components use `useI18n()` → `t`, and `tn` for plurals; pure helpers take an `ITranslate` argument (`translatorFor(locale)` outside React). Messages live in JSON: add the English message to `src/i18n/locales/en-US.json` and the same key to `tr-TR.json`, `de-DE.json` and `ru-RU.json` (a test checks the keys match). Placeholders are `{{name}}`; plurals are i18next suffix keys (`key_one`, `key_other`, Russian also `key_few`, `key_many`). Figma terms such as Collections stay as in the web app.
- Follow the existing pattern: inline `style` objects with the CSS variables from `src/ui.css` (`var(--ink)`, `var(--line)`), and class names from `ui.css` for hover and focus states.
- No JSX comments to label sections (agents/comments.md).

## Before you finish

- `pnpm typecheck` and `pnpm build` pass.
- Logic you moved out of a component into `utils/` has a spec (agents/testing.md).
