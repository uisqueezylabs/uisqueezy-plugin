/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IDesignTokensView } from '../../design-tokens'

export interface IFetchDesignTokensMessage {
  type: 'fetch-design-tokens'
  projectId: string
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
