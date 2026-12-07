/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IPushDecisions } from './interfaces'

/**
 * Shared push defaults and user-facing copy used by sandbox push and the UI.
 */
export class PushDefaults {
  static readonly KEEP_EVERYTHING: IPushDecisions = {
    overwriteTokenIds: [],
    deleteVariableIds: [],
    allowUnlinked: false,
  }

  /** Lists in the UI are capped; the counts stay exact. */
  static readonly MAX_SUMMARY_ITEMS = 25

  static readonly LINK_FIRST_MESSAGE =
    'This file has variables from an earlier UISqueezy sync that are not linked yet. ' +
    'Run Pull from Figma once to link them, then sync again; otherwise a second set of variables would be created.'
}
