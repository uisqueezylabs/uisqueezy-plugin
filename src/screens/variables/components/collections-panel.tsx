import type { CollectionKey, ICollectionNavItem } from '@/screens/variables/types'
import { COLOR_GROUPS } from '@/screens/variables/utils'

interface ICollectionsPanelProps {
  collections: ICollectionNavItem[]
  activeKey: CollectionKey
  onSelect: (key: CollectionKey) => void
}

interface ICollectionIconProps {
  item: ICollectionNavItem
  active: boolean
}

function CollectionIcon({ item, active }: ICollectionIconProps) {
  if (item.key === 'colors') {
    return (
      <span
        style={{ width: 14, display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'center', flexShrink: 0 }}
      >
        {COLOR_GROUPS.slice(0, 3).map((group) => (
          <span key={String(group.key)} style={{ width: 5, height: 5, borderRadius: 8, background: group.color }} />
        ))}
      </span>
    )
  }

  if (item.key === 'typography') {
    return (
      <span style={{ width: 14, color: item.color, fontSize: 12, fontWeight: 800, textAlign: 'center', flexShrink: 0 }}>
        A
      </span>
    )
  }

  return (
    <span
      style={{
        width: 10,
        height: 10,
        borderRadius: item.key === 'radii' ? 4 : 2,
        border: active ? 'none' : `1.5px solid ${item.color}`,
        background: active ? item.color : 'transparent',
        flexShrink: 0,
      }}
    />
  )
}

export function CollectionsPanel({ collections, activeKey, onSelect }: ICollectionsPanelProps) {
  return (
    <aside
      style={{
        borderRight: '1px solid var(--line)',
        background: 'var(--bg)',
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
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
        <span style={{ fontSize: 11, color: 'var(--mid)', fontWeight: 800, letterSpacing: '0.02em' }}>TOKENS</span>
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

      <div style={{ flex: 1, overflowY: 'auto', padding: '8px 8px' }}>
        {collections.map((item) => {
          const active = item.key === activeKey

          return (
            <button
              type="button"
              key={item.key}
              onClick={() => onSelect(item.key)}
              style={{
                width: '100%',
                height: 36,
                border: 'none',
                borderRadius: 7,
                background: active ? 'var(--accent-2)' : 'transparent',
                color: active ? 'var(--accent)' : 'var(--ink-2)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '0 10px',
                textAlign: 'left',
                fontFamily: 'inherit',
              }}
            >
              <CollectionIcon item={item} active={active} />
              <span
                style={{
                  flex: 1,
                  minWidth: 0,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  fontSize: 12,
                  fontWeight: active ? 700 : 600,
                }}
              >
                {item.shortLabel || item.label}
              </span>
              <span
                style={{ color: active ? 'var(--soft)' : 'var(--soft)', fontSize: 11, fontWeight: 700, flexShrink: 0 }}
              >
                {item.count}
              </span>
            </button>
          )
        })}
      </div>
    </aside>
  )
}
