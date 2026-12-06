// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import { useMemo, useState } from 'react'
import type { IFigmaCollectionToken, IFigmaVariableCollectionDetail } from '@/app/types'
import type { ModuleFilter } from '@/app/screens/collections/types'
import { countByModule, filterCollectionTokens, visibleModules } from '@/app/screens/collections/utils/collection-tokens'

export interface IUseCollectionsScreenOptions {
  detail: IFigmaVariableCollectionDetail | null
  onSelectCollection: (collectionId: string) => void
}

const NO_TOKENS: IFigmaCollectionToken[] = []

/** Module filter and search of the Collections screen. Selecting a collection resets both and loads its detail. */
export function useCollectionsScreen({ detail, onSelectCollection }: IUseCollectionsScreenOptions) {
  const [selectedModule, setSelectedModule] = useState<ModuleFilter>('all')
  const [query, setQuery] = useState('')

  const tokens = detail?.customTokens ?? NO_TOKENS
  const moduleCounts = useMemo(() => countByModule(tokens), [tokens])
  const modules = useMemo(() => visibleModules(moduleCounts), [moduleCounts])
  const filteredTokens = useMemo(
    () => filterCollectionTokens(tokens, selectedModule, query),
    [tokens, selectedModule, query],
  )

  const selectCollection = (collectionId: string) => {
    setSelectedModule('all')
    setQuery('')
    onSelectCollection(collectionId)
  }

  return {
    selectedModule,
    setSelectedModule,
    query,
    setQuery,
    moduleCounts,
    modules,
    filteredTokens,
    selectCollection,
  }
}
