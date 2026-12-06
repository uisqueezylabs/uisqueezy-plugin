/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

/**
 * Figma push/pull contract shared with uisqueezy-backend. Stays at the repo root (not under
 * `src/`): it is a partly generated wire-format package consumed by the sandbox and tests, not
 * by the UI. Prefer this barrel over the generated files. Sync with `pnpm contract:sync`.
 * Docs: uisqueezy-backend/docs/figma-push-contract.md, figma-pull-contract.md
 *
 * Layout (NestJS-style domains; DTOs stay interfaces — do not wrap in classes):
 *   collections/  hand-edited figmaCollections snapshot types
 *   pull/         generated pull payload + schema
 *   push/         generated push manifest/ack types + schemas
 *   __fixtures__/ generated JSON fixtures (do not move)
 */

export * from './collections'
export * from './pull'
export * from './push'
