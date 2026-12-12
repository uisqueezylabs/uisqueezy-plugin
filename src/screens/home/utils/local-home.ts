/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { ITranslate } from '@/i18n'
import type { IHomeArea } from '@/screens/home/types'
import type { IDesignTokensView, ITokenHealthReport } from '@/types'

export interface ILocalHomeAreas {
  tokens: IHomeArea
  styles: IHomeArea
  health: IHomeArea
  export: IHomeArea
}

/** Area cards of Home for the open Figma file (no UISqueezy project): what the file has, read in place. */
export function buildLocalHomeAreas(
  view: IDesignTokensView | null,
  health: ITokenHealthReport | null,
  formatCount: number,
  { t, tn }: ITranslate,
): ILocalHomeAreas {
  const variables = view?.variableCount ?? 0
  const collections = view?.collections.length ?? 0
  const textStyles = view?.textStyles.length ?? 0
  const effectStyles = view?.effectStyles.length ?? 0
  const problems = health ? health.counts.error + health.counts.warning : 0
  return {
    tokens: {
      description: variables ? t('home.local.tokensReady') : t('home.local.tokensEmpty'),
      statuses: [
        { label: tn('home.areas.tokenCount', variables), on: variables > 0 },
        collections
          ? { label: tn('home.areas.collectionCount', collections), on: true }
          : { label: t('home.areas.noCollections'), on: false },
      ],
    },
    styles: {
      description: t('home.local.stylesDescription'),
      statuses: [
        { label: tn('home.local.textStyleCount', textStyles), on: textStyles > 0 },
        { label: tn('home.local.effectStyleCount', effectStyles), on: effectStyles > 0 },
      ],
    },
    health: {
      description: t('home.local.healthDescription'),
      statuses: [
        !health || health.checkedTokens === 0
          ? { label: t('home.local.healthNothing'), on: false }
          : problems
            ? { label: tn('home.local.problemCount', problems), on: false }
            : { label: t('home.local.healthOk'), on: true },
      ],
    },
    export: {
      description: t('home.areas.exportDescription'),
      statuses: [{ label: tn('home.areas.formatCount', formatCount), on: variables > 0 }],
    },
  }
}
