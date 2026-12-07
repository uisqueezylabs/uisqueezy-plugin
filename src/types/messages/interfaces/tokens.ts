/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { PartialTokenResponse, TokenModule } from '../../tokens'

export interface IModuleSuccessMessage {
  type: 'module-success'
  module: TokenModule
  projectId: string
  tokens: PartialTokenResponse
}

export interface IModuleErrorMessage {
  type: 'module-error'
  module: TokenModule
  projectId: string
  message: string
}

export interface IFetchModuleMessage {
  type: 'fetch-module'
  projectId: string
  module: TokenModule
}
