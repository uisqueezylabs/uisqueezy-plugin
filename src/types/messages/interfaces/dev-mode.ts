/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IInspectSelection } from '../../dev-mode'

/** Dev Mode: the selected layers changed (sent on start and on every selection change). */
export interface IInspectSelectionMessage {
  type: 'inspect-selection'
  selection: IInspectSelection
}

/** Dev Mode: CSS names of the open file's tokens, as the CSS export writes them. */
export interface IFetchDevNamesMessage {
  type: 'fetch-dev-names'
}

export interface IDevNamesSuccessMessage {
  type: 'dev-names-success'
  /** Variable id → CSS custom property name. */
  names: Record<string, string>
}
