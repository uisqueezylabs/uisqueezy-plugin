/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { DatabaseIcon } from '@/screens/collections/components/sidebar/collections-icons'
import { ModuleNavButton } from '@/screens/collections/components/sidebar/module-nav-button'
import type { ModuleCounts, ModuleFilter } from '@/screens/collections/types'
import { formatPulledAt, MODULE_LABELS } from '@/screens/collections/utils'
import type { FigmaCollectionTokenModule, IFigmaVariableCollectionSummary } from '@/types'

interface ICollectionNavItemProps {
  collection: IFigmaVariableCollectionSummary
  active: boolean
  modules: FigmaCollectionTokenModule[]
  moduleCounts: ModuleCounts
  selectedModule: ModuleFilter
  onSelect: () => void
  onSelectModule: (module: FigmaCollectionTokenModule) => void
}

export function CollectionNavItem({
  collection,
  active,
  modules,
  moduleCounts,
  selectedModule,
  onSelect,
  onSelectModule,
}: ICollectionNavItemProps) {
  return (
    <div style={{ marginBottom: 2 }}>
      <button
        type="button"
        onClick={onSelect}
        style={{
          width: '100%',
          minHeight: 46,
          border: 'none',
          borderRadius: 7,
          background: active ? 'var(--paper-3)' : 'transparent',
          color: active ? 'var(--ink)' : 'var(--ink-2)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: 9,
          padding: '7px 9px',
          textAlign: 'left',
          fontFamily: 'inherit',
        }}
      >
        <span style={{ width: 14, height: 14, flexShrink: 0, display: 'flex' }}>
          <DatabaseIcon color={active ? 'var(--accent)' : 'var(--soft)'} />
        </span>
        <span style={{ minWidth: 0, flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span
            style={{
              fontSize: 12,
              fontWeight: 700,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {collection.name}
          </span>
          <span
            style={{
              fontSize: 10,
              color: 'var(--soft)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {formatPulledAt(collection.lastPulledAt)}
          </span>
        </span>
        <span style={{ color: 'var(--soft)', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
          {collection.tokenCount ?? collection.variableCount ?? 0}
        </span>
      </button>

      {modules.length > 0 && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
            margin: '3px 0 6px 19px',
            paddingLeft: 9,
            borderLeft: '1px solid var(--line)',
          }}
        >
          {modules.map((module) => (
            <ModuleNavButton
              key={module}
              active={selectedModule === module}
              label={MODULE_LABELS[module]}
              count={moduleCounts.get(module) || 0}
              onClick={() => onSelectModule(module)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
