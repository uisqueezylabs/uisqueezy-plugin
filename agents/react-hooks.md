# React hooks rules

How state, side effects and plugin messages are handled in the UI (`src/`).

## Where state lives

- `usePluginController` (`hooks/usePluginController.ts`) is the root hook. It reads the active screen from the router (`useLocation`), owns the project config, composes the domain hooks, routes sandbox messages to them, and returns the actions screens call. `RootLayout` (`src/routes/root-layout.tsx`) calls it once and provides it through `PluginContext`; route components read it with `usePlugin()`. Its spec renders it inside a router (`withRouter()` from `__tests__/helpers/router.ts`).
- Domain state lives in one hook per area:
  - `useSyncState`: sync/pull status, error, pull report, push summary and review, last synced time.
  - `useAuthState`: sign-in progress message and one-off sign-in notice.
  - `useTokenModules`: tokens, the per-module cache and `loadModule`.
  - `useFigmaCollections`: collections, selection, detail, loading and error.
  - `useCopyToClipboard`: copy through the sandbox with a short "copied" state.
- Add a new area as a new `use<Area>.ts` hook and compose it in `usePluginController`. Do not grow `usePluginController` with raw `useState` for a new area.

## Writing a hook

- Name it `use<Thing>`, one exported hook per file, the file named exactly like the hook (`use<Thing>.ts`).
- Put it in `src/hooks/` only if it is global (used across screens or by `usePluginController`). A hook for one screen goes in `screens/<screen>/hooks/` (agents/structure.md). Export it from that folder's `index.ts` and import it from the barrel outside the folder (agents/structure.md, "Hook, utils and types barrels").
- Return an object with named fields, not a tuple (except for trivial two-value hooks).
- Expose intent-level functions (`reset`, `select`, `applyCollections`), not raw setters, when callers would otherwise repeat the same sequence of updates.
- Keep the hook thin. Pure calculations (state transitions, counts, cache rules) go in `utils/` and are unit-tested there. A hook calls them.
- Call hooks only at the top level of a component or another hook, never in conditions or loops.

## Effects and subscriptions

- Use `useEffect` only to sync with something outside React: window listeners, timers. Do not use it to derive state from other state; compute it during render or with `useMemo`.
- Every effect that subscribes or starts a timer returns a cleanup. Clear a running timer before you start a new one.
- Listen to sandbox messages only through `usePluginMessage`. It subscribes once and calls the latest handler, so handlers may read current state without being re-created.
- When a handler must see a value that changed before React re-renders (a project or selection id), keep it in a ref with `useLatest` and write the ref at the same time as the state. Explain why in the hook's TSDoc.
- Drop replies for a project other than the active one (`isActiveProject`), since the user may switch projects while a request is running.

## State updates

- Use the functional form (`setConfig(prev => …)`) when the next value depends on the previous one, especially in message handlers.
- Keep state minimal. Derive values such as `tokenCount` with `useMemo` or plain expressions instead of storing them.
- Use `useCallback` and `useMemo` only for an expensive calculation or a value that must stay stable for a dependency array or a memoized child. Do not wrap every function by default.

## Talking to the sandbox

- Send with `postToPlugin(message)` from `utils/messaging/` (`PluginBridge`). The message must be a `PluginMessage`; add a new message type under `types/messages/interfaces/` (and the `to-ui` / `to-plugin` unions) before you send it.
- Handle a new `UIMessage` type in the `switch` in `usePluginController`, and delegate the work to the matching domain hook.

## Tests

- Every hook has a spec at the mirrored path: `src/hooks/useSyncState.ts` → `__tests__/hooks/useSyncState.spec.ts`, `src/screens/variables/hooks/useVariablesScreen.ts` → `__tests__/screens/variables/hooks/useVariablesScreen.spec.ts`.
- Hook specs run in `happy-dom`: put `/** @vitest-environment happy-dom */` right after the copyright header. Other specs run in Node. Use `renderHook` and `act` from `@testing-library/react`.
- Use `__tests__/helpers/fake-plugin-ui.ts`: `stubPluginBridge()` records what the UI posts to the sandbox, `sendToUI()` delivers a sandbox message, `signedInConfig()` and `capabilities()` build fixtures. Call `vi.unstubAllGlobals()` in `afterEach`.
- Use fake timers (`vi.useFakeTimers()`) for hooks with timeouts.
- Pure logic still goes in `utils/` with its own Node spec; the hook spec covers wiring, messages and effects.

## Before you finish

- `pnpm typecheck`, `pnpm test` and `pnpm build` pass.
