/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { ITokenResponse, PartialTokenResponse, TokenModule } from '@/types'

/** Variables-screen token payload helpers. */
export class TokenResponse {
  static readonly MODULES: TokenModule[] = [
    'colors',
    'typography',
    'radii',
    'spacing',
    'shadow',
    'size',
    'breakpoint',
    'zIndices',
  ]

  static empty(projectName = ''): ITokenResponse {
    return {
      projectName,
      palette: [],
      successColor: [],
      warnColor: [],
      infoColor: [],
      errorColor: [],
      typography: null,
      radii: [],
      spacing: [],
      shadow: [],
      size: [],
      breakpoint: [],
      zIndices: [],
    }
  }

  /** Merges one fetched module into the tokens loaded so far, keeping the known project name when the module has none. */
  static merge(base: ITokenResponse | null, partial: PartialTokenResponse): ITokenResponse {
    return {
      ...(base || TokenResponse.empty(partial.projectName || '')),
      ...partial,
      projectName: partial.projectName || base?.projectName,
    }
  }

  static typographyCount(typography: ITokenResponse['typography']): number {
    if (!typography) return 0
    return (
      (typography.base?.length || 0) +
      (typography.fontSizeHeading?.length || 0) +
      (typography.fontSizeBody?.length || 0) +
      (typography.letterSpacing?.length || 0) +
      (typography.lineHeight?.length || 0) +
      (typography.fontWeight?.length || 0) +
      (typography.fontFamilyList?.length || 0) +
      (typography.paragraphSpacing?.length || 0) +
      (typography.customTokens?.length || 0)
    )
  }

  static count(tokens: ITokenResponse | null): number {
    if (!tokens) return 0
    const colorGroupsCount = tokens.colorGroups
      ? Object.values(tokens.colorGroups).reduce((acc, group) => acc + group.length, 0)
      : 0
    return (
      tokens.palette.length +
      tokens.successColor.length +
      tokens.warnColor.length +
      tokens.infoColor.length +
      tokens.errorColor.length +
      colorGroupsCount +
      (tokens.radii?.length || 0) +
      (tokens.spacing?.length || 0) +
      (tokens.shadow?.length || 0) +
      (tokens.size?.length || 0) +
      (tokens.breakpoint?.length || 0) +
      (tokens.zIndices?.length || 0) +
      TokenResponse.typographyCount(tokens.typography)
    )
  }
}
