// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import { useMemo, useState } from 'react'
import type { ITokenResponse } from '@/app/types'
import type { CollectionKey, ColorViewMode } from '@/app/screens/variables/types'
import type { ILoadModuleOptions } from '@/app/hooks/useTokenModules'
import type { ModuleCache } from '@/app/utils/module-cache'
import { emptyTokenResponse } from '@/app/utils/tokens'
import { buildCollections } from '@/app/screens/variables/utils/variable-collections'

export interface IUseVariablesScreenOptions {
  tokens: ITokenResponse | null
  moduleCache: ModuleCache
  onLoadCollection?: (module: CollectionKey, options?: ILoadModuleOptions) => void
}

/** Selection, search and view mode of the Tokens screen. Selecting a collection clears the search and loads that module. */
export function useVariablesScreen({ tokens, moduleCache, onLoadCollection }: IUseVariablesScreenOptions) {
  const visibleTokens = useMemo(() => tokens || emptyTokenResponse(), [tokens])
  const collections = useMemo(() => buildCollections(visibleTokens), [visibleTokens])
  const [activeKey, setActiveKey] = useState<CollectionKey>('colors')
  const [query, setQuery] = useState('')
  const [colorViewMode, setColorViewMode] = useState<ColorViewMode>('list')

  const activeCollection = collections.find(item => item.key === activeKey) || collections[0]
  const activeCache = moduleCache[activeCollection.key]

  const selectCollection = (key: CollectionKey) => {
    setActiveKey(key)
    setQuery('')
    onLoadCollection?.(key)
  }

  const refresh = () => onLoadCollection?.(activeCollection.key, { force: true })

  return {
    visibleTokens,
    collections,
    activeCollection,
    activeCache,
    query,
    setQuery,
    colorViewMode,
    setColorViewMode,
    selectCollection,
    refresh,
  }
}
