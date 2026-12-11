/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { CollectionsPanel, VariablesContent, VariablesHeader } from '@/screens/variables/components'
import { type IUseVariablesScreenOptions, useVariablesScreen } from '@/screens/variables/hooks'
import type { IFigmaVariableCollectionSummary, ITokenResponse } from '@/types'
import type { ModuleCache } from '@/utils'

interface IVariablesScreenProps {
  tokens: ITokenResponse | null
  onCopy: (val: string) => void
  copiedValue: string | null
  moduleCache?: ModuleCache
  onLoadCollection?: IUseVariablesScreenOptions['onLoadCollection']
  isAuthenticated: boolean
  onSignIn?: () => void
  figmaCollections?: IFigmaVariableCollectionSummary[]
}

export function VariablesScreen({
  tokens,
  onCopy,
  copiedValue,
  moduleCache = {},
  onLoadCollection,
  isAuthenticated,
  onSignIn,
  figmaCollections,
}: IVariablesScreenProps) {
  const screen = useVariablesScreen({ tokens, moduleCache, onLoadCollection, figmaCollections })

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(184px, 22%) minmax(0, 1fr)',
        gridTemplateRows: 'minmax(0, 1fr)',
        height: '100%',
        minHeight: 0,
        background: 'var(--bg)',
        overflow: 'hidden',
      }}
    >
      <CollectionsPanel
        collections={screen.collections}
        activeKey={screen.activeCollection.key}
        onSelect={screen.selectCollection}
      />

      <section style={{ display: 'flex', flexDirection: 'column', minWidth: 0, minHeight: 0 }}>
        <VariablesHeader
          activeCollection={screen.activeCollection}
          query={screen.query}
          onQueryChange={screen.setQuery}
          colorViewMode={screen.colorViewMode}
          onColorViewModeChange={screen.setColorViewMode}
          isRefreshing={screen.activeCache?.status === 'loading'}
          lastFetchedAt={screen.activeCache?.fetchedAt}
          error={screen.activeCache?.error}
          onRefresh={screen.refresh}
          figmaCollections={screen.figmaCollectionOptions}
          figmaCollectionFilter={screen.figmaCollectionFilter}
          onFigmaCollectionFilterChange={screen.setFigmaCollectionFilter}
        />
        <VariablesContent
          activeCollection={screen.activeCollection}
          tokens={screen.visibleTokens}
          copiedValue={copiedValue}
          onCopy={onCopy}
          query={screen.query}
          colorViewMode={screen.colorViewMode}
          isAuthenticated={isAuthenticated}
          onSignIn={onSignIn}
          cacheStatus={screen.activeCache?.status}
        />
      </section>
    </div>
  )
}
