/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { CURRENT } from '@/i18n/i18n'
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

  static get LINK_FIRST_MESSAGE(): string {
    return CURRENT.t('messages.result.linkFirst')
  }
}
