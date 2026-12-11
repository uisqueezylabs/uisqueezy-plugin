/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { ExportFormats } from '@/shared'
import type { ExportFormatId } from '@/types'

interface IExportFormatGridProps {
  active: ExportFormatId
  onSelect: (format: ExportFormatId) => void
}

/** Every export format as a tile with its name and what it is for. */
export function ExportFormatGrid({ active, onSelect }: IExportFormatGridProps) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 8 }}>
      {ExportFormats.all.map((format) => {
        const selected = format.id === active
        return (
          <button
            key={format.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onSelect(format.id)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: 6,
              minWidth: 0,
              padding: '10px 12px',
              borderRadius: 10,
              border: selected ? '1.5px solid var(--accent)' : '1px solid var(--line)',
              background: selected ? 'var(--accent-2)' : 'var(--bg)',
              boxShadow: selected ? '0 0 0 3px color-mix(in oklch, var(--accent) 14%, transparent)' : 'none',
              cursor: 'pointer',
              textAlign: 'left',
              fontFamily: 'inherit',
              transition: 'border-color 0.15s, background 0.15s, box-shadow 0.15s',
            }}
          >
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: selected ? 'var(--accent)' : 'var(--ink)',
                maxWidth: '100%',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {format.label}
            </span>
            <span
              style={{
                fontSize: 10.5,
                lineHeight: 1.4,
                color: 'var(--mid)',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {format.description}
            </span>
          </button>
        )
      })}
    </div>
  )
}
