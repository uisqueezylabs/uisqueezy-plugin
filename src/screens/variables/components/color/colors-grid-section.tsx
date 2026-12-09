import type { IColorGroupView } from '@/screens/variables/types'
import { colorEntryKey, colorEntryLabel } from '@/screens/variables/utils'

interface IColorsGridSectionProps {
  groups: IColorGroupView[]
  copiedHex: string | null
  onCopy: (hex: string) => void
}

export function ColorsGridSection({ groups, copiedHex, onCopy }: IColorsGridSectionProps) {
  const totalCount = groups.reduce((acc, group) => acc + group.entries.length, 0)
  if (!totalCount) return null

  return (
    <div>
      {groups
        .filter((group) => group.entries.length > 0)
        .map((group) => (
          <div key={group.key} style={{ borderBottom: '1px solid var(--paper-3)' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 12px',
                background: 'var(--paper-2)',
                borderBottom: '1px solid var(--paper-3)',
              }}
            >
              <div style={{ width: 7, height: 7, borderRadius: '50%', background: group.color, flexShrink: 0 }} />
              <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--ink-2)', flex: 1 }}>{group.label}</span>
              <span
                style={{
                  fontSize: 10,
                  color: 'var(--soft)',
                  background: 'var(--paper-3)',
                  borderRadius: 10,
                  padding: '1px 6px',
                }}
              >
                {group.entries.length}
              </span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(132px, 1fr))',
                gap: 8,
                padding: 12,
              }}
            >
              {group.entries.map((entry) => {
                const copied = copiedHex === entry.hex

                return (
                  <button
                    type="button"
                    key={colorEntryKey(entry)}
                    onClick={() => onCopy(entry.hex)}
                    style={{
                      minWidth: 0,
                      border: copied ? '1px solid var(--moss-soft)' : '1px solid var(--paper-3)',
                      borderRadius: 8,
                      background: copied ? 'var(--moss-soft)' : 'var(--bg)',
                      padding: 8,
                      cursor: 'pointer',
                      textAlign: 'left',
                      fontFamily: 'inherit',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                    onMouseEnter={(event) => {
                      if (!copied) event.currentTarget.style.background = 'var(--paper-2)'
                    }}
                    onMouseLeave={(event) => {
                      if (!copied) event.currentTarget.style.background = 'var(--bg)'
                    }}
                  >
                    <span
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 6,
                        background: entry.hex,
                        border: '1px solid var(--swatch-border)',
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ minWidth: 0, flex: 1 }}>
                      <span
                        style={{
                          display: 'block',
                          fontSize: 11,
                          fontWeight: 600,
                          color: 'var(--ink-2)',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {colorEntryLabel(group.label, entry)}
                      </span>
                      <span
                        style={{
                          display: 'block',
                          marginTop: 2,
                          fontSize: 10,
                          color: copied ? 'var(--moss)' : 'var(--soft)',
                          fontFamily: 'var(--font-mono)',
                          fontWeight: copied ? 700 : 400,
                        }}
                      >
                        {copied ? 'Copied!' : entry.hex}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        ))}
    </div>
  )
}
