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

/** Export formats, in the same list style as the Tokens and Collections pages. */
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
        {ExportFormats.all.map((format) => {
          const selected = format.id === active
          return (
            <button
              key={format.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onSelect(format.id)}
              style={{
                width: '100%',
                minHeight: 30,
                border: 'none',
                borderRadius: 7,
                background: selected ? 'var(--accent-2)' : 'transparent',
                color: selected ? 'var(--accent)' : 'var(--ink-2)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '4px 8px 4px 10px',
                textAlign: 'left',
                fontFamily: 'inherit',
              }}
            >
              <span
                style={{
                  flex: 1,
                  minWidth: 0,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  fontSize: 12,
                  fontWeight: selected ? 700 : 600,
                }}
              >
                {format.label}
              </span>
            </button>
          )
        })}
      </div>
    </aside>
  )
}
