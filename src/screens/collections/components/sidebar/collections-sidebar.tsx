/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { CollectionNavItem } from '@/screens/collections/components/sidebar/collection-nav-item'
import type { ModuleCounts, ModuleFilter } from '@/screens/collections/types'
import type { FigmaCollectionTokenModule, IFigmaVariableCollectionSummary } from '@/types'

interface ICollectionsSidebarProps {
  collections: IFigmaVariableCollectionSummary[]
  selectedCollectionId: string | null
  hasDetail: boolean
  isLoading: boolean
  modules: FigmaCollectionTokenModule[]
  moduleCounts: ModuleCounts
  selectedModule: ModuleFilter
  onSelectCollection: (collectionId: string) => void
  onSelectModule: (module: FigmaCollectionTokenModule) => void
}

export function CollectionsSidebar({
  collections,
  selectedCollectionId,
  hasDetail,
  isLoading,
  modules,
  moduleCounts,
  selectedModule,
  onSelectCollection,
  onSelectModule,
}: ICollectionsSidebarProps) {
  return (
    <aside
      style={{
        borderRight: '1px solid var(--line)',
        background: 'var(--bg)',
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
        minHeight: 0,
      }}
    >
      <div
        style={{
          height: 48,
          flexShrink: 0,
          padding: '0 14px',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          borderBottom: '1px solid var(--paper-3)',
        }}
      >
        <span style={{ fontSize: 11, color: 'var(--mid)', fontWeight: 800, letterSpacing: '0.02em' }}>COLLECTIONS</span>
        <span
          style={{
            minWidth: 22,
            height: 18,
            borderRadius: 12,
            background: 'var(--paper-3)',
            color: 'var(--soft)',
            fontSize: 11,
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {collections.length}
        </span>
      </div>

      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '8px' }}>
        {collections.map((collection) => {
          const active = collection.id === selectedCollectionId
          return (
            <CollectionNavItem
              key={collection.id}
              collection={collection}
              active={active}
              modules={active && hasDetail ? modules : []}
              moduleCounts={moduleCounts}
              selectedModule={selectedModule}
              onSelect={() => onSelectCollection(collection.id)}
              onSelectModule={onSelectModule}
            />
          )
        })}

        {!collections.length && !isLoading && (
          <div
            style={{ padding: '18px 10px', fontSize: 11, lineHeight: 1.5, color: 'var(--soft)', textAlign: 'center' }}
          >
            No Figma collections yet. Pull from Figma to view collections.
          </div>
        )}
      </div>
    </aside>
  )
}
