/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IDesignTokensView, ITokenDraft } from '../../design-tokens'

/** `source: 'figma'` reads the open Figma file (no sign-in); the answer then carries `FIGMA_FILE_SOURCE_ID`. */
export interface IFetchDesignTokensMessage {
  type: 'fetch-design-tokens'
  projectId: string
  source?: 'figma' | 'uisqueezy'
}

/** Gives this Figma file a new UISqueezy file id: the next push treats it as a new file. */
export interface IRenewFileIdentityMessage {
  type: 'renew-file-identity'
  projectId: string
}

export interface IDesignTokensSuccessMessage {
  type: 'design-tokens-success'
  projectId: string
  view: IDesignTokensView
}

export interface IDesignTokensErrorMessage {
  type: 'design-tokens-error'
  projectId: string
  message: string
}

/** Creates or updates a token: in the open Figma file, or in the linked UISqueezy project when `projectId` is set. */
export interface ISaveTokenMessage {
  type: 'save-token'
  requestId: string
  draft: ITokenDraft
  projectId?: string
}

/** Deletes a token from the open Figma file, or from the linked UISqueezy project when `projectId` is set. */
export interface IDeleteTokenMessage {
  type: 'delete-token'
  requestId: string
  variableId: string
  projectId?: string
  /** UISqueezy: tokens that reference it keep its value instead of blocking the delete. */
  detachReference?: boolean
}

export interface ITokenWriteDoneMessage {
  type: 'token-write-done'
  requestId: string
  /** The saved token; missing after a delete. */
  variableId?: string
}

export interface ITokenWriteErrorMessage {
  type: 'token-write-error'
  requestId: string
  message: string
  /** UISqueezy error code, e.g. TOKEN_REFERENCED or INSUFFICIENT_CREDITS. */
  code?: string
}
