/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useMemo, useState } from 'react'
import type { ILoadModuleOptions } from '@/hooks'
import type { CollectionKey, ColorViewMode } from '@/screens/variables/types'
import { buildCollections } from '@/screens/variables/utils'
import type { ITokenResponse } from '@/types'
import type { ModuleCache } from '@/utils'
import { emptyTokenResponse } from '@/utils'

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

  const activeCollection = collections.find((item) => item.key === activeKey) || collections[0]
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
