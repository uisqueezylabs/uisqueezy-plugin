# Routing rules

How screens are reached in the plugin UI. Read this before you add a screen, a page under a screen or a link between screens.

## The router

- The UI uses React Router 7 (`react-router`) in declarative mode: `AppRouter` (`src/routes/app-router.tsx`) renders a `MemoryRouter` and `useRoutes(APP_ROUTES)`. Figma's iframe has no address bar and no usable browser history, so never use `BrowserRouter` or `HashRouter`.
- Stay on React Router 7 while the plugin is on React 18; v8 needs React 19.
- No loaders or actions: screen data comes from the sandbox through `usePluginController`, not from the router. A data router (`createMemoryRouter`) would add about 55 KB to `ui.html` for nothing.

## Where things go

```
src/routes/
  route-paths.ts        RoutePaths: every path, of(screen, editor), screenOf(path), focus helpers
  app-routes.tsx        APP_ROUTES: the route table
  app-router.tsx        AppRouter (MemoryRouter + useRoutes)
  root-layout.tsx       RootLayout: runs usePluginController once, provides PluginContext, picks the shell
  screens/              One route component per page: <name>-route.tsx
```

- Paths are only written in `RoutePaths`. Code navigates with `RoutePaths.X` or `RoutePaths.of(screen)`, never a string literal.
- A route component (`routes/screens/<name>-route.tsx`, exports `<Name>Route`) reads the controller with `usePlugin()`, maps it to the screen's props and handles navigation (`useNavigate`). The screen in `screens/<screen>/` stays free of the router and of `usePlugin()`: it takes props and reports intent through `on*` callbacks.
- The shells stay router-free too: `AppShell`, `AppSidebar` and `AppHeader` get the active `screen` and an `onNavigate` callback from `RootLayout`; `DevModeShell` gets `tab`, `onTabChange` and the `<Outlet />` as children.

## Adding a screen or a page

1. Add the path to `RoutePaths` (and to `Screen` in `src/types/ui/` when it is a new screen with a sidebar entry).
2. Add a route component in `routes/screens/` and its entry in `APP_ROUTES`.
3. Data the screen needs when it opens goes in `enterScreen` in `usePluginController`. It runs on every navigation (each has its own `location.key`), however the route changed.
4. A page under a screen (`/export/result`) is a child route of that screen's path, so `screenOf` keeps the sidebar entry active. A page that needs state from an earlier step redirects to its parent with `<Navigate replace />` when that state is gone.

## State in the route

- State that says what is on screen goes in the path or the search string: the export result page is `/export/result`, a focused token is `/collections?collection=<id>&token=<name>` (`RoutePaths.tokenFocus` / `RoutePaths.focusOf`).
- Everything else (options, loaded data, request ids) stays in the domain hooks.

## Dev Mode

- Dev Mode's tabs live under `/dev` (`DEV_INSPECT`, `DEV_TOKENS`, `DEV_SETTINGS`). `RoutePaths.of(screen, 'dev')` maps a screen to its tab.
- `RootLayout` sends a path of the other editor to that editor's first page (`/dev/inspect` or `/`).

## Tests

- Hooks that read the router render inside `withRouter(path)` from `__tests__/helpers/router.ts`.
- Navigation between pages is tested through `AppRouter` (`__tests__/routes/app-router.spec.ts`, happy-dom), with `initialPath` to open a page directly.
- `RoutePaths` has a Node spec; a new path gets a case there.
