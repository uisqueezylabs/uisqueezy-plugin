# API and HTTP layer

Rules for `src/api/`, the code that talks to the UISqueezy API. Read this before you add an endpoint call, change token handling or touch error messages.

## Where it runs

- `src/api/` lives in `src/` but runs only in the Figma sandbox: `plugin/code.ts` imports it and webpack bundles it into `code.js`. Tokens are in `figma.clientStorage`, which the UI iframe cannot reach.
- Only `plugin/` imports `@/api`. UI code (`screens/`, `layouts/`, `components/`, `hooks/`, `utils/`) never imports it and never calls `fetch`. The UI asks the sandbox with `postToPlugin` and gets the answer back as a message.
- Every request to the API goes through one `ApiClient` instance created in `plugin/code.ts`. Do not create a second one: the token refresh is single-flight only inside one instance. Sign in is the only exception (`DeviceLoginFlow`), because it runs before there is a session.
- A new API domain must be added to `networkAccess` in `manifest.json`.

## Layout

```
src/api/
  index.ts              Barrel: the public API the plugin imports (`@/api`)
  constants.ts          Timeouts, retry limits, header names, sign in messages
  types/                Option and result interfaces, one file per subject, index.ts barrel
  errors/               ApiError, ReauthRequiredError, NetworkError, user-facing messages
  http/                 HttpTransport (fetch, timeout, 429 retry), ResponseEnvelope, ApiErrorFactory, Jwt
  session/              SessionManager: reads tokens, refreshes them single-flight, ends the session
  client/               ApiClient: authorized requests, 401 → refresh → retry, logout
  auth/                 DeviceLoginFlow: browser sign in (create session, poll)
```

## Object-oriented style

- This layer is written with classes, not free functions. One class per file, the file named after it in kebab-case (`http-transport.ts` exports `HttpTransport`).
- A class with state or dependencies takes them in its constructor (`new ApiClient(options)`, `new SessionManager(store, transport, now)`) and keeps them in `private readonly` fields. Use the TypeScript `private` keyword, not `#private` fields.
- Stateless helpers are `static` methods on a class named after what they handle (`ResponseEnvelope.unwrap`, `ApiErrorFactory.fromResponse`, `Jwt.expiresAt`). Internal helpers are `private static`.
- Type guards are static methods on the error class: `ApiError.is(error, code?)`, `ReauthRequiredError.is(error)`, `NetworkError.is(error)`. Do not add free `isXxx` functions.
- Each class depends on the next layer down, never up: `ApiClient` → `SessionManager` → `HttpTransport`. `DeviceLoginFlow` uses `HttpTransport` directly.
- Pass `fetch`, `now` and `sleep` through the options so tests can replace them. Never read `Date.now()` or call the global `fetch` directly inside a method.
- Public classes implement an interface from `types/` when other code depends on them (`ApiClient implements IApiClient`). Code that only needs requests depends on the interface (`IPushTransport`, `ISessionStore`), not on the class.

## Behaviour that must not change

- Bearer is always the access token. On a 401: one refresh, then the request once more; a second 401 ends the session.
- The refresh token is single use. Store the new pair in one write before anything else, and retry a lost refresh only inside `REFRESH_RETRY_WINDOW_MS`.
- Read the tokens from storage on every request, because another plugin window may have rotated them.
- A request without a body sends no `Content-Type`; the backend answers 400 to an empty JSON body.
- Every error the layer throws has a `message` that can be shown to the user as is. Add new status or code texts in `ApiErrorFactory.describe`.

## Imports and tests

- Code outside `src/api/` imports from the `@/api` barrel. Files inside `src/api/` import each other by file path (`@/api/http/http-transport`), never through a barrel, so no cycles appear.
- Specs live in `__tests__/api/`, mirroring `src/api/` (`__tests__/api/client/api-client.spec.ts`). Use the fakes in `__tests__/helpers/fake-api.ts` (`scriptedFetch`, `MemoryStore`) instead of mocking modules.
