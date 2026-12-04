# QA: plugin v1.0.23 (PLG-FAZ-0 … PLG-FAZ-6)

Checks against `uisqueezy-backend/docs/figma-plugin-handoff-2026-11.md` §8, plus the push and pull
round trip (`figma-push-contract.md` §5). **Auto** = covered by `pnpm test`; **Manual** = needs Figma
and a running backend. Fill in the last column while testing.

## Session

| Check | How | Result |
|---|---|---|
| New session → approve → tokens stored; a second poll answers `consumed` and is not an error | Auto (`device-login.spec.ts`) + Manual | |
| Not approved within 10 min → `expired` → Try again | Auto + Manual | |
| Body-less `POST /plugin/auth/sessions` answers 201 (no content-type sent) | Auto (request shape) + Manual (network tab) | |

## Refresh

| Check | How | Result |
|---|---|---|
| Access token expires (or is edited) → 401 → one refresh → request repeated | Auto (`client.spec.ts`) + Manual: wait 15 min, then sync | |
| After a refresh the stored `refreshToken` changed | Auto + Manual (`uisqueezy_config:session` in clientStorage) | |
| Five requests failing together send one `/auth/refresh` | Auto | |
| Old refresh token reused after 10 s → 401 → current access token 401 → sign in screen | Manual | |
| Plugin open in two files: both keep the session | Auto (rotated by another window) + Manual | |
| Plugin closed for 3 days: refresh still works (within 7 days) | Manual | |

## Session independence

| Check | How | Result |
|---|---|---|
| Sign out on the web → plugin keeps working | Manual | |
| Sign out in the plugin → web stays signed in | Manual | |
| Change the password on the web → plugin's next request → sign in screen with a reason | Manual | |
| `POST /auth/logout?all=true` → plugin signed out too | Manual | |
| `refreshToken` or `idToken` as Bearer → 401 | Backend; the plugin only sends the access token (Auto) | |

## Push

| Check | How | Result |
|---|---|---|
| Viewer: Sync disabled with an explanation; a forced ack gets 403 and a readable message | Auto (`permissions.spec.ts`) + Manual with a VIEWER member | |
| Editor, FREE, 0 credits: ack 402, note shown, ack stored; credits back → resent, `charged: true` | Auto (`push.spec.ts`) + Manual | |
| Same ack twice: `applied: 0`, `charged: false` | Backend (idempotent ack); Manual via a second sync | |
| `codeSyntax.WEB` equals the CSS export name (name with `/`, custom token, colour group shade) | Manual: compare Dev Mode with `GET /variables/:projectId/css` | |
| A variable with an old WEB name gets the new one on the next push, no credits charged | Auto (`apply-manifest.spec.ts`) + Manual | |
| No `codeSyntax` in the manifest: the existing WEB value stays | Auto | |
| `unmapped` not 0: note shown, push not blocked | Auto (summary) + Manual | |
| Review: conflict kept by default, overwritten when ticked | Auto (`review.spec.ts`) + Manual | |
| Review: deleted-in-UISqueezy variable kept by default, deleted when ticked, gone from the next review | Auto + Manual | |
| v1 sync file, nothing linked: review asks to pull first; "Create a new set anyway" works | Auto + Manual | |
| Figma Starter plan, Light/Dark project: only the default mode written, warning shown | Auto + Manual | |

## API key

The plugin no longer uses project API keys (decision in PLG-FAZ-6). Check instead:

| Check | How | Result |
|---|---|---|
| Config from 1.0.22 with a stored key: key removed, sign in card says why | Auto (`storage.spec.ts`) + Manual: install 1.0.22, connect with a key, update | |

## Errors

| Check | How | Result |
|---|---|---|
| 403/404/422 show `data.message`, not the root `message` | Auto (`http.spec.ts`, `client.spec.ts`) | |
| 402 `INSUFFICIENT_CREDITS` and 429 `RATE_LIMITED` show readable texts | Auto | |
| Non-UUID project id → 400 `INVALID_ID` with a readable text | Auto | |
| FREE plan pull that fails on the server: balance unchanged (refund) | Manual | |
| 429: back off and retry, tokens kept | Auto | |
| Very large pull: refused before upload with a readable message (and 413 is readable too) | Auto (`pull.spec.ts`) + Manual with a large file | |

## Round trip (push contract §5)

| Check | How | Result |
|---|---|---|
| Empty file: sync → pull with the same values → report has no created, linked, updatedFromFigma, keptLocal or conflicts | Manual | |
| Pulled payload validates against `pull-payload.schema.json` | Auto | |
| Ack validates against `push-ack.schema.json` | Auto | |

## Answers to the open questions (handoff §9)

1. **Body size:** pull payloads are measured before upload and refused over 1 MiB with a message. Please tell us if real files hit this; raising the limit for `/plugin/pull` and `/plugin/push/:id/ack` would be the fix.
2. **402 on ack:** the plugin still writes Figma, stores the ack and resends it on start and before the next sync or pull of the project. Sync is not blocked by missing credits; pull is.
3. **`capabilities.syncToFigma` for viewers:** the plugin gates on the role and `actions.tokenUpdate` (`permission_denied`), not on `syncToFigma`. A backend fix is still welcome so other clients do not repeat the mistake.
4. **Where requests run:** all on the main thread (`code.ts`), through one API client with a single-flight refresh.
5. **x-api-key:** the plugin no longer uses it. The `/figma/*` key endpoints can be retired once no 1.0.22 installs remain.
