/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IDesignTokensView } from '@/types'
import type { DesignTokensSection, IDesignTokensNavItem } from '../types'

const TOKENS_TEXT =
  'Design tokens are the named values of your design system, such as colors, sizes and fonts. Pull them from the variables in this Figma file, or create them in UISqueezy.'

const STYLE_NOUNS = { typography: 'text', shadows: 'shadow', blurs: 'blur' } as const

const STYLES_TEXT =
  "Styles combine several values, like a text style's font, size and line height. Pull them from the text and effect styles in this Figma file, or create them in UISqueezy."

/** Texts of the design tokens screen that depend on what is shown. */
export class DesignTokensScreenText {
  /** Empty state of the current page, or null when it has tokens or a search is running. */
  static empty(
    view: IDesignTokensView,
    active: IDesignTokensNavItem | null,
    searching: boolean,
    section: DesignTokensSection | null,
  ): { title: string; description: string } | null {
    if (searching || (active && active.count > 0)) return null
    if (!view.variableCount && !view.styleCount) return { title: 'No tokens yet', description: TOKENS_TEXT }
    if (!active || !section) return { title: 'No collections yet', description: TOKENS_TEXT }
    if (section.kind === 'styles')
      return { title: `No ${STYLE_NOUNS[section.group]} styles yet`, description: STYLES_TEXT }
    return { title: `No tokens in ${active.label} yet`, description: TOKENS_TEXT }
  }
}
