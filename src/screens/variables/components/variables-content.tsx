/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { ColorsGridSection, ColorsSection } from '@/screens/variables/components/color'
import { TypographySection } from '@/screens/variables/components/typography-section'
import { VariableGroup } from '@/screens/variables/components/variable-group'
import {
  VariablesLoadingState,
  VariablesNoTokensState,
  VariablesSignInState,
} from '@/screens/variables/components/variables-empty-state'
import type { ColorViewMode, ICollectionNavItem } from '@/screens/variables/types'
import {
  buildColorGroups,
  filterTypography,
  filterVariables,
  isScaleCollection,
  SCALE_COLLECTIONS,
} from '@/screens/variables/utils'
import type { ITokenResponse } from '@/types'
import type { ModuleCacheStatus } from '@/utils'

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
  if (!groups.some((group) => group.entries.length)) return <VariablesNoTokensState />

  return colorViewMode === 'grid' ? (
    <ColorsGridSection groups={groups} copiedHex={copiedValue} onCopy={onCopy} />
  ) : (
    <ColorsSection groups={groups} copiedHex={copiedValue} onCopy={onCopy} />
  )
}

function TokensBody({ activeCollection, tokens, query, colorViewMode, copiedValue, onCopy }: ITokensBodyProps) {
  const { key } = activeCollection

  if (key === 'colors') {
    return (
      <ColorsBody
        tokens={tokens}
        query={query}
        colorViewMode={colorViewMode}
        copiedValue={copiedValue}
        onCopy={onCopy}
      />
    )
  }

  if (key === 'typography') {
    const typography = filterTypography(tokens.typography, query)
    return typography ? (
      <TypographySection typography={typography} copiedValue={copiedValue} onCopy={onCopy} />
    ) : (
      <VariablesNoTokensState />
    )
  }

  if (!isScaleCollection(key)) return <VariablesNoTokensState />

  const items = filterVariables(tokens[key], query)
  const scale = SCALE_COLLECTIONS[key]
  return items.length ? (
    <VariableGroup
      label={scale.label}
      color={scale.color}
      kind={scale.kind}
      items={items}
      copiedValue={copiedValue}
      onCopy={onCopy}
    />
  ) : (
    <VariablesNoTokensState />
  )
}

/** Shows sign in before loading state, and the loading rows until the active module has been fetched once. */
export function VariablesContent({ isAuthenticated, onSignIn, cacheStatus, ...body }: IVariablesContentProps) {
  const isLoading = cacheStatus === 'loading' || !cacheStatus

  return (
    <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
      {!isAuthenticated ? (
        <VariablesSignInState onSignIn={onSignIn} />
      ) : isLoading ? (
        <VariablesLoadingState />
      ) : (
        <TokensBody {...body} />
      )}
    </div>
  )
}
