/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { type ReactNode, useState } from 'react'
import { ExportFormats } from '@/shared'
import type { ExportFormatGroup, ExportFormatId } from '@/types'

interface IExportFormatListProps {
  active: ExportFormatId
  onSelect: (format: ExportFormatId) => void
}

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

const GROUP_ICONS: Record<ExportFormatGroup, ReactNode> = {
  web: (
    <>
      <circle cx="8" cy="8" r="5.5" {...stroke} />
      <path
        d="M2.5 8h11M8 2.5c1.6 1.6 2.3 3.4 2.3 5.5S9.6 11.9 8 13.5C6.4 11.9 5.7 10.1 5.7 8S6.4 4.1 8 2.5Z"
        {...stroke}
      />
    </>
  ),
  javascript: (
    <path
      d="M5.5 3C4 3 4 4 4 5.5S3 8 2.5 8C3 8 4 8.5 4 10s0 2.5 1.5 2.5M10.5 3C12 3 12 4 12 5.5S13 8 13.5 8c-.5 0-1.5.5-1.5 2s0 2.5-1.5 2.5"
      {...stroke}
    />
  ),
  tokens: <path d="M8 2.5 13.5 8 8 13.5 2.5 8Z M8 5.5 10.5 8 8 10.5 5.5 8Z" {...stroke} />,
  native: (
    <>
      <rect x="4.5" y="2" width="7" height="12" rx="1.8" {...stroke} />
      <path d="M7 11.8h2" {...stroke} />
    </>
  ),
}

/** Export formats grouped by platform, styled like the pages of the design tokens screen. */
export function ExportFormatList({ active, onSelect }: IExportFormatListProps) {
  const [closed, setClosed] = useState<ReadonlySet<ExportFormatGroup>>(new Set())
  const toggle = (group: ExportFormatGroup) =>
    setClosed((prev) => {
      const next = new Set(prev)
      if (next.has(group)) next.delete(group)
      else next.add(group)
      return next
    })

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
        {ExportFormats.groups().map(({ group, label, formats }) => {
          const open = !closed.has(group)
          const holdsActive = formats.some((format) => format.id === active)
          return (
            <div key={group} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <button
                type="button"
                aria-expanded={open}
                onClick={() => toggle(group)}
                style={{
                  width: '100%',
                  minHeight: 30,
                  border: 'none',
                  borderRadius: 7,
                  background: 'transparent',
                  color: holdsActive ? 'var(--ink)' : 'var(--ink-2)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '4px 8px 4px 10px',
                  textAlign: 'left',
                  fontFamily: 'inherit',
                }}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 16 16"
                  aria-hidden="true"
                  style={{ flexShrink: 0, color: 'var(--mid)' }}
                >
                  {GROUP_ICONS[group]}
                </svg>
                <span
                  style={{
                    flex: 1,
                    minWidth: 0,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  {label}
                </span>
                <span
                  style={{
                    minWidth: 20,
                    padding: '1px 6px',
                    borderRadius: 999,
                    background: 'var(--paper-3)',
                    color: 'var(--ink-2)',
                    fontSize: 10,
                    fontWeight: 700,
                    textAlign: 'center',
                  }}
                >
                  {formats.length}
                </span>
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 10 10"
                  aria-hidden="true"
                  style={{ flexShrink: 0, transform: open ? 'rotate(-90deg)' : 'rotate(90deg)' }}
                >
                  <path
                    d="M3.5 2 6.5 5 3.5 8"
                    fill="none"
                    stroke="var(--mid)"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
              {open &&
                formats.map((format) => {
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
                        padding: '4px 8px 4px 32px',
                        textAlign: 'left',
                        fontFamily: 'inherit',
                        fontSize: 12,
                        fontWeight: selected ? 700 : 600,
                      }}
                    >
                      <span
                        style={{
                          flex: 1,
                          minWidth: 0,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {format.label}
                      </span>
                      {selected && (
                        <span
                          aria-hidden="true"
                          style={{
                            width: 6,
                            height: 6,
                            borderRadius: '50%',
                            background: 'var(--accent)',
                            flexShrink: 0,
                          }}
                        />
                      )}
                    </button>
                  )
                })}
            </div>
          )
        })}
      </div>
    </aside>
  )
}
