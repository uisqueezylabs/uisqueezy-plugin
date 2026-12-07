/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { CollectionsPanel, VariablesContent, VariablesHeader } from '@/screens/variables/components'
import { type IUseVariablesScreenOptions, useVariablesScreen } from '@/screens/variables/hooks'
import type { ITokenResponse } from '@/types'
import type { ModuleCache } from '@/utils'

interface IVariablesScreenProps {
  tokens: ITokenResponse | null
  onCopy: (val: string) => void
  copiedValue: string | null
  moduleCache?: ModuleCache
  onLoadCollection?: IUseVariablesScreenOptions['onLoadCollection']
  isAuthenticated: boolean
  onSignIn?: () => void
}

export function VariablesScreen({
  tokens,
  onCopy,
  copiedValue,
  moduleCache = {},
  onLoadCollection,
  isAuthenticated,
  onSignIn,
}: IVariablesScreenProps) {
  const screen = useVariablesScreen({ tokens, moduleCache, onLoadCollection })

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(184px, 22%) minmax(0, 1fr)',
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
