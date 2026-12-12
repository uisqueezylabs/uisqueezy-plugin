/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useMemo, useState } from 'react'
import { useI18n } from '@/i18n'
import type { IDesignTokenFocus, IDesignTokenStyleView, IDesignTokensView, IDesignTokenVariableView } from '@/types'
import type { DesignTokensTab, DesignTokensTreeRow, IDesignTokensNavItem } from '../types'
import { DesignTokensNav } from '../utils/design-tokens-nav'
import { DesignTokensTree } from '../utils/design-tokens-tree'

const split = (name: string) => name.split('/')

const ALL_OPEN: ReadonlySet<string> = new Set()

/** Page selection, search, open groups and mode choice of the design tokens screen. */
export function useDesignTokensScreen(
  view: IDesignTokensView | null,
  tab: DesignTokensTab,
  focus: IDesignTokenFocus | null = null,
) {
  const [selectedKey, setSelectedKey] = useState<string | null>(
    focus && tab === 'collections' ? `collection:${focus.collectionId}` : null,
  )
  const [query, setQuery] = useState(focus?.name ?? '')
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set())
  const [modeByCollection, setModeByCollection] = useState<Record<string, string>>({})

  const i18n = useI18n()
  const items = useMemo(() => DesignTokensNav.items(view, tab, i18n), [view, tab, i18n])
  const selectable = useMemo(() => DesignTokensNav.selectable(items), [items])
  const active: IDesignTokensNavItem | null =
    selectable.find((item) => item.key === selectedKey) ??
    selectable.find((item) => item.count > 0) ??
    selectable[0] ??
    null
  const section = active?.section ?? null

  const collection =
    section?.kind === 'collection' ? (view?.collections.find((item) => item.id === section.collectionId) ?? null) : null
  const modeOf = (collectionId: string): string | null => {
    const owner = view?.collections.find((item) => item.id === collectionId)
    if (!owner) return null
    return owner.modes.find((mode) => mode.id === modeByCollection[owner.id])?.id ?? owner.modes[0]?.id ?? null
  }
  const collectionNames = useMemo(() => new Map((view?.collections ?? []).map((item) => [item.id, item.name])), [view])

  const searching = query.trim().length > 0
  const openGroups = searching ? ALL_OPEN : collapsed

  const variables = useMemo(
    () =>
      view && section && section.kind !== 'styles'
        ? DesignTokensNav.variables(DesignTokensNav.sectionVariables(view, section), query)
        : [],
    [view, section, query],
  )
  const styles = useMemo(
    () =>
      view && section?.kind === 'styles'
        ? DesignTokensNav.styles(DesignTokensNav.groupStyles(view, section.group), query)
        : [],
    [view, section, query],
  )

  const variableRows: DesignTokensTreeRow<IDesignTokenVariableView>[] = useMemo(
    () =>
      DesignTokensTree.rows(
        variables,
        (variable) =>
          tab === 'all'
            ? [collectionNames.get(variable.collectionId) ?? '', ...split(variable.name)]
            : split(variable.name),
        (variable) => `${variable.tokenId}:${variable.collectionId}`,
        openGroups,
      ),
    [variables, tab, collectionNames, openGroups],
  )
  const styleRows: DesignTokensTreeRow<IDesignTokenStyleView>[] = useMemo(
    () =>
      DesignTokensTree.rows(
        styles,
        (style) => split(style.name),
        (style) => style.styleId,
        openGroups,
      ),
    [styles, openGroups],
  )

  return {
    items,
    active,
    section,
    collection,
    modeId: collection ? modeOf(collection.id) : null,
    modeOf,
    variables,
    styles,
    variableRows,
    styleRows,
    searching,
    query,
    setQuery,
    select: (key: string) => {
      setSelectedKey(key)
      setQuery('')
      setCollapsed(new Set())
    },
    toggleGroup: (key: string) => {
      if (searching) return
      setCollapsed((prev) => {
        const next = new Set(prev)
        if (next.has(key)) next.delete(key)
        else next.add(key)
        return next
      })
    },
    selectMode: (nextModeId: string) => {
      if (!collection) return
      setModeByCollection((prev) => ({ ...prev, [collection.id]: nextModeId }))
    },
  }
}
