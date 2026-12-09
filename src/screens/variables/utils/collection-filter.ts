/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type {
  IColorEntry,
  IFigmaVariableCollectionSummary,
  ITokenResponse,
  ITypographyTokens,
  IVariableItem,
} from '@/types'

/** Collections that can be used as a filter: those with at least one linked UISqueezy token. */
export function filterableCollections(collections: IFigmaVariableCollectionSummary[] | undefined) {
  return (collections || []).filter((collection) => (collection.tokenIds?.length ?? 0) > 0)
}

/** Keeps only the tokens linked to the given ids; a null id set returns the tokens unchanged. Font family strings carry no id, so they are blanked. */
export function filterTokensByCollection(tokens: ITokenResponse, tokenIds: ReadonlySet<string> | null): ITokenResponse {
  if (!tokenIds) return tokens

  const keep = <T extends IColorEntry | IVariableItem>(items: T[] | undefined): T[] =>
    (items || []).filter((item) => Boolean(item.id && tokenIds.has(item.id)))

  const colorGroups = Object.fromEntries(
    Object.entries(tokens.colorGroups || {})
      .map(([name, entries]) => [name, keep(entries)] as const)
      .filter(([, entries]) => entries.length > 0),
  )

  const typography: ITypographyTokens | null = tokens.typography
    ? {
        ...tokens.typography,
        fontFamilyBody: '',
        fontFamilyHeading: '',
        base: keep(tokens.typography.base),
        fontSizeHeading: keep(tokens.typography.fontSizeHeading),
        fontSizeBody: keep(tokens.typography.fontSizeBody),
        letterSpacing: keep(tokens.typography.letterSpacing),
        lineHeight: keep(tokens.typography.lineHeight),
        fontWeight: keep(tokens.typography.fontWeight),
        fontFamilyList: keep(tokens.typography.fontFamilyList),
        paragraphSpacing: keep(tokens.typography.paragraphSpacing),
        customTokens: keep(tokens.typography.customTokens),
      }
    : null

  return {
    ...tokens,
    palette: keep(tokens.palette),
    successColor: keep(tokens.successColor),
    warnColor: keep(tokens.warnColor),
    infoColor: keep(tokens.infoColor),
    errorColor: keep(tokens.errorColor),
    colorGroups,
    typography,
    radii: keep(tokens.radii),
    spacing: keep(tokens.spacing),
    shadow: keep(tokens.shadow),
    size: keep(tokens.size),
    breakpoint: keep(tokens.breakpoint),
    zIndices: keep(tokens.zIndices),
  }
}
