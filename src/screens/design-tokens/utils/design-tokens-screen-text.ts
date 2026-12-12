/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { CURRENT, type ITranslate } from '@/i18n'
import type { DesignTokenSource } from '@/types'
import type { DesignTokensSection, IDesignTokensNavItem } from '../types'

/** Texts of the design tokens screen that depend on what is shown. */
export class DesignTokensScreenText {
  /** Empty state of the current page, or null when it has tokens or a search is running. */
  static empty(
    active: IDesignTokensNavItem | null,
    searching: boolean,
    section: DesignTokensSection | null,
    { t }: ITranslate = CURRENT,
    source: DesignTokenSource = 'uisqueezy',
  ): { title: string; description: string } | null {
    if (searching || (active && active.count > 0)) return null
    const file = source === 'figma'
    const tokensText = t(file ? 'designTokens.emptyTokensFile' : 'designTokens.emptyTokens')
    if (!active || !section) return { title: t('designTokens.noCollections'), description: tokensText }
    if (section.kind === 'styles')
      return {
        title: t('designTokens.emptyStylesIn', { name: t(`designTokens.styleNouns.${section.group}`) }),
        description: t(file ? 'designTokens.emptyStylesFile' : 'designTokens.emptyStyles'),
      }
    return { title: t('designTokens.emptyIn', { name: active.label }), description: tokensText }
  }
}
