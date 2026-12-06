// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import React from 'react'
import type { ITokenResponse } from '@/app/types'
import type { ColorViewMode, ICollectionNavItem } from '@/app/screens/variables/types'
import type { ModuleCacheStatus } from '@/app/utils/module-cache'
import { filterTypography, filterVariables } from '@/app/screens/variables/utils/token-filters'
import { SCALE_COLLECTIONS, buildColorGroups, isScaleCollection } from '@/app/screens/variables/utils/variable-collections'
import { ColorsGridSection } from '@/app/screens/variables/components/colors-grid-section'
import { ColorsSection } from '@/app/screens/variables/components/colors-section'
import { TypographySection } from '@/app/screens/variables/components/typography-section'
import { VariableGroup } from '@/app/screens/variables/components/variable-group'
import { VariablesLoadingState, VariablesNoTokensState, VariablesSignInState } from '@/app/screens/variables/components/variables-empty-state'

interface IVariablesContentProps {
  activeCollection: ICollectionNavItem
  tokens: ITokenResponse
  copiedValue: string | null
  onCopy: (val: string) => void
  query: string
  colorViewMode: ColorViewMode
  isAuthenticated: boolean
  onSignIn?: () => void
  cacheStatus?: ModuleCacheStatus
}

interface ITokensBodyProps {
  activeCollection: ICollectionNavItem
  tokens: ITokenResponse
  copiedValue: string | null
  onCopy: (val: string) => void
  query: string
  colorViewMode: ColorViewMode
}

function ColorsBody({ tokens, query, colorViewMode, copiedValue, onCopy }: Omit<ITokensBodyProps, 'activeCollection'>) {
  const groups = buildColorGroups(tokens, query)
  if (!groups.some(group => group.entries.length)) return <VariablesNoTokensState />

  return colorViewMode === 'grid'
    ? <ColorsGridSection groups={groups} copiedHex={copiedValue} onCopy={onCopy} />
    : <ColorsSection groups={groups} copiedHex={copiedValue} onCopy={onCopy} />
}

function TokensBody({ activeCollection, tokens, query, colorViewMode, copiedValue, onCopy }: ITokensBodyProps) {
  const { key } = activeCollection

  if (key === 'colors') {
    return <ColorsBody tokens={tokens} query={query} colorViewMode={colorViewMode} copiedValue={copiedValue} onCopy={onCopy} />
  }

  if (key === 'typography') {
    const typography = filterTypography(tokens.typography, query)
    return typography
      ? <TypographySection typography={typography} copiedValue={copiedValue} onCopy={onCopy} />
      : <VariablesNoTokensState />
  }

  if (!isScaleCollection(key)) return <VariablesNoTokensState />

  const items = filterVariables(tokens[key], query)
  const scale = SCALE_COLLECTIONS[key]
  return items.length
    ? <VariableGroup label={scale.label} color={scale.color} kind={scale.kind} items={items} copiedValue={copiedValue} onCopy={onCopy} />
    : <VariablesNoTokensState />
}

/** Shows sign in before loading state, and the loading rows until the active module has been fetched once. */
export function VariablesContent({ isAuthenticated, onSignIn, cacheStatus, ...body }: IVariablesContentProps) {
  const isLoading = cacheStatus === 'loading' || !cacheStatus

  return (
    <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
      {!isAuthenticated
        ? <VariablesSignInState onSignIn={onSignIn} />
        : isLoading
          ? <VariablesLoadingState />
          : <TokensBody {...body} />}
    </div>
  )
}
