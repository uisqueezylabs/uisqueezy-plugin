/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useMemo, useState } from 'react'
import type { IDesignTokenCollectionView, IDesignTokensView } from '@/types'
import type { IDesignTokensNavItem } from '../types'
import { DesignTokensNav } from '../utils/design-tokens-nav'

/** Selection, search and mode choice of the design tokens screen. */
export function useDesignTokensScreen(view: IDesignTokensView | null) {
  const [selectedKey, setSelectedKey] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [modeByCollection, setModeByCollection] = useState<Record<string, string>>({})

  const items = useMemo(() => DesignTokensNav.items(view), [view])
  const active: IDesignTokensNavItem | null = items.find((item) => item.key === selectedKey) ?? items[0] ?? null
  const section = active?.section ?? null

  const collection: IDesignTokenCollectionView | null =
    section?.kind === 'collection' ? (view?.collections.find((item) => item.id === section.collectionId) ?? null) : null
  const modeId = collection
    ? (collection.modes.find((mode) => mode.id === modeByCollection[collection.id])?.id ??
      collection.modes[0]?.id ??
      null)
    : null

  const variables = useMemo(
    () => (collection ? DesignTokensNav.variables(collection.variables, query) : []),
    [collection, query],
  )
  const styles = useMemo(() => {
    if (!view || !section || section.kind === 'collection') return []
    return DesignTokensNav.styles(section.kind === 'text-styles' ? view.textStyles : view.effectStyles, query)
  }, [view, section, query])

  return {
    items,
    active,
    collection,
    modeId,
    variables,
    styles,
    query,
    setQuery,
    select: (key: string) => {
      setSelectedKey(key)
      setQuery('')
    },
    selectMode: (nextModeId: string) => {
      if (!collection) return
      setModeByCollection((prev) => ({ ...prev, [collection.id]: nextModeId }))
    },
  }
}
