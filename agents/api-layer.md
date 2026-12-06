# API and HTTP layer

Rules for `src/api/`, the code that talks to the UISqueezy API. Read this before you add an endpoint call, change token handling or touch error messages.

## Where it runs

- `src/api/` lives in `src/` but runs only in the Figma sandbox: `src/code.ts` imports it and webpack bundles it into `code.js`. Tokens are in `figma.clientStorage`, which the UI iframe cannot reach.
- Only `src/code.ts` / `src/sandbox/` import `@/api`. UI code (`screens/`, `layouts/`, `components/`, `hooks/`, `utils/`) never imports it and never calls `fetch`. The UI asks the sandbox with `postToPlugin` and gets the answer back as a message. `src/shared/` also must not import `@/api`.
- Every request to the API goes through one `ApiClient` instance created in `src/code.ts` / `PluginHost`. Do not create a second one: the token refresh is single-flight only inside one instance. Sign in is the only exception (`DeviceLoginFlow`), because it runs before there is a session.
- A new API domain must be added to `networkAccess` in `manifest.json`.

## Layout

```
src/api/
  index.ts                 Barrel: the public API the plugin imports (`@/api`)
  types/index.ts           Compatibility re-exports of domain interfaces/
  http/
    http.transport.ts      HttpTransport (+ DEFAULT_TIMEOUT_MS, rate-limit constants)
    api-error.factory.ts   ApiErrorFactory
    response.envelope.ts   ResponseEnvelope
    jwt.ts                 Jwt
    interfaces/            transport + envelope subjects
  errors/
    api.error.ts           ApiError
    network.error.ts       NetworkError (+ MESSAGE)
    reauth-required.error.ts  ReauthRequiredError (+ SESSION_ENDED, SIGN_IN_REQUIRED)
  session/
    session.manager.ts     SessionManager (+ REFRESH_LEEWAY_MS, RETRY_WINDOW_MS)
    interfaces/store.ts    ISessionStore
  client/
    api.client.ts          ApiClient (+ VERSION_HEADER)
    interfaces/client.ts   IApiClient, options, IRequestOptions
  auth/
    device-login.flow.ts   DeviceLoginFlow (+ timeouts, MESSAGES)
    interfaces/            device-login subjects
```

Same NestJS discipline as `sandbox/` / `shared/` / `utils/`: dotted role suffixes, domain `interfaces/`, constants and user-facing strings on the owning class, domain barrels keep public aliases (`PLUGIN_VERSION_HEADER`, `LOGIN_MESSAGES`, `NETWORK_ERROR_MESSAGE`, …).

## Object-oriented style

- This layer is written with classes, not free functions. One class per file, NestJS dotted role name (`http.transport.ts` exports `HttpTransport`).
- A class with state or dependencies takes them in its constructor (`new ApiClient(options)`, `new SessionManager(store, transport, now)`) and keeps them in `private readonly` fields. Use the TypeScript `private` keyword, not `#private` fields.
- Stateless helpers are `static` methods on a class named after what they handle (`ResponseEnvelope.unwrap`, `ApiErrorFactory.fromResponse`, `Jwt.expiresAt`). Internal helpers are `private static`.
- Type guards are static methods on the error class: `ApiError.is(error, code?)`, `ReauthRequiredError.is(error)`, `NetworkError.is(error)`. Do not add free `isXxx` functions.
- Each class depends on the next layer down, never up: `ApiClient` → `SessionManager` → `HttpTransport`. `DeviceLoginFlow` uses `HttpTransport` directly.
- Pass `fetch`, `now` and `sleep` through the options so tests can replace them. Never read `Date.now()` or call the global `fetch` directly inside a method.
- Public classes implement an interface from the domain `interfaces/` when other code depends on them (`ApiClient implements IApiClient`). Code that only needs requests depends on the interface (`IPushTransport`, `ISessionStore`), not on the class.

## Behaviour that must not change

- Bearer is always the access token. On a 401: one refresh, then the request once more; a second 401 ends the session.
- The refresh token is single use. Store the new pair in one write before anything else, and retry a lost refresh only inside `SessionManager.RETRY_WINDOW_MS`.
- Read the tokens from storage on every request, because another plugin window may have rotated them.
- A request without a body sends no `Content-Type`; the backend answers 400 to an empty JSON body.
- Every error the layer throws has a `message` that can be shown to the user as is. Add new status or code texts in `ApiErrorFactory.describe`.

## Imports and tests

- Code outside `src/api/` imports from the `@/api` barrel. Files inside `src/api/` import each other by file path (`@/api/http/http.transport`), never through a barrel, so no cycles appear.
- Specs live in `__tests__/api/`, mirroring `src/api/` (`__tests__/api/client/api.client.spec.ts`). Use the fakes in `__tests__/helpers/fake-api.ts` (`scriptedFetch`, `MemoryStore`) instead of mocking modules.
