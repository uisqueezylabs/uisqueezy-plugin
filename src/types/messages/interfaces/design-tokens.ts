/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IDesignTokensView, ILocalTokenDraft } from '../../design-tokens'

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

/** Creates or updates a token in the open Figma file (local mode). */
export interface ISaveLocalTokenMessage {
  type: 'save-local-token'
  requestId: string
  draft: ILocalTokenDraft
}

/** Deletes a token from the open Figma file (local mode). */
export interface IDeleteLocalTokenMessage {
  type: 'delete-local-token'
  requestId: string
  variableId: string
}

export interface ILocalTokenDoneMessage {
  type: 'local-token-done'
  requestId: string
  /** The saved token; missing after a delete. */
  variableId?: string
}

export interface ILocalTokenErrorMessage {
  type: 'local-token-error'
  requestId: string
  message: string
}
