/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** Where the token editor writes, or null when the tokens are read only. */
export type TokenEditAccess =
  | { mode: 'file' }
  | {
      mode: 'project'
      projectId: string
      /** Credits one save or delete uses, when the server says. */
      cost: number | null
      /** Why a new token can't be added now (credits, plan), shown on the button. */
      blocked: string | null
    }
