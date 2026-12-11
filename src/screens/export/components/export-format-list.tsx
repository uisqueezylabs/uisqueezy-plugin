/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { ExportFormats } from '@/shared'
import type { ExportFormatId } from '@/types'

interface IExportFormatListProps {
  active: ExportFormatId
  onSelect: (format: ExportFormatId) => void
}

/** Export formats grouped by platform, like the pages of the design tokens screen. */
export function ExportFormatList({ active, onSelect }: IExportFormatListProps) {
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
          borderBottom: '1px solid var(--paper-3)',
          fontSize: 11,
          color: 'var(--mid)',
          fontWeight: 800,
          letterSpacing: '0.02em',
        }}
      >
        FORMATS
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: 8, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {ExportFormats.groups().map(({ group, label, formats }) => (
          <div key={group} style={{ display: 'flex', flexDirection: 'column', gap: 2, marginBottom: 6 }}>
            <span
              style={{
                padding: '6px 10px 2px',
                fontSize: 10,
                fontWeight: 700,
                color: 'var(--soft)',
                letterSpacing: '0.03em',
                textTransform: 'uppercase',
              }}
            >
              {label}
            </span>
            {formats.map((format) => {
              const selected = format.id === active
              return (
                <button
                  key={format.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onSelect(format.id)}
                  style={{
                    width: '100%',
                    minHeight: 38,
                    border: 'none',
                    borderRadius: 7,
                    background: selected ? 'var(--accent-2)' : 'transparent',
                    color: selected ? 'var(--accent)' : 'var(--ink-2)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    gap: 1,
                    padding: '4px 10px',
                    textAlign: 'left',
                    fontFamily: 'inherit',
                  }}
                >
                  <span style={{ fontSize: 12, fontWeight: selected ? 700 : 600 }}>{format.label}</span>
                  <span style={{ fontSize: 10, color: 'var(--soft)', fontFamily: 'var(--font-mono)' }}>
                    .{format.extension}
                  </span>
                </button>
              )
            })}
          </div>
        ))}
      </div>
    </aside>
  )
}
