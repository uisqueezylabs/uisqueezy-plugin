/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useMemo, useState } from 'react'
import type { ILoadModuleOptions } from '@/hooks'
import type { CollectionKey, ColorViewMode } from '@/screens/variables/types'
import { buildCollections, filterableCollections, filterTokensByCollection } from '@/screens/variables/utils'
import type { IFigmaVariableCollectionSummary, ITokenResponse } from '@/types'
import type { ModuleCache } from '@/utils'
import { emptyTokenResponse } from '@/utils'

export interface IUseVariablesScreenOptions {
  tokens: ITokenResponse | null
  moduleCache: ModuleCache
  onLoadCollection?: (module: CollectionKey, options?: ILoadModuleOptions) => void
  figmaCollections?: IFigmaVariableCollectionSummary[]
}

/**
 * Selection, search and view mode of the Tokens screen. Selecting a collection clears the search and loads that module.
 * The Figma collection filter lists only collections with linked tokens; a filter whose collection disappears falls back to all.
 */
export function useVariablesScreen({
  tokens,
  moduleCache,
  onLoadCollection,
  figmaCollections,
}: IUseVariablesScreenOptions) {
  const figmaCollectionOptions = useMemo(() => filterableCollections(figmaCollections), [figmaCollections])
  const [figmaCollectionFilter, setFigmaCollectionFilter] = useState<string | null>(null)
  const activeFigmaCollection = figmaCollectionOptions.find((item) => item.id === figmaCollectionFilter) || null
  const visibleTokens = useMemo(() => {
    const allTokens = tokens || emptyTokenResponse()
    return filterTokensByCollection(allTokens, activeFigmaCollection ? new Set(activeFigmaCollection.tokenIds) : null)
  }, [tokens, activeFigmaCollection])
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
    figmaCollectionOptions,
    figmaCollectionFilter: activeFigmaCollection?.id ?? null,
    setFigmaCollectionFilter,
  }
}
