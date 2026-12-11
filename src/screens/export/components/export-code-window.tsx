/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { type CSSProperties, useMemo, useState } from 'react'
import { type CodePartKind, ExportCodeLines, ExportFile, PREVIEW_LINE_LIMIT } from '@/screens/export/utils'
import type { IExportFile } from '@/types'

interface IExportCodeWindowProps {
  file: IExportFile
  warnings: number
}

export const CODE_COLORS = {
  background: 'oklch(16.93% 0.0041 285.95)',
  bar: 'oklch(20.11% 0.0039 286.04)',
  text: 'oklch(87.11% 0.0055 286.29)',
  border: 'rgb(255 255 255 / 10%)',
  muted: 'rgb(255 255 255 / 45%)',
} as const

const PART_STYLES: Record<CodePartKind, CSSProperties> = {
  comment: { fontStyle: 'italic', color: 'oklch(55.1% 0.0234 264.36)' },
  selector: { color: 'oklch(74.27% 0.1348 311.06)' },
  name: { color: 'oklch(82.92% 0.092 180.7)' },
  value: { color: 'oklch(74.86% 0.1381 37.46)' },
  swatch: {},
}

/** Dark code window like the web app's: file tab, line numbers, colored code and a status bar. */
export function ExportCodeWindow({ file, warnings }: IExportCodeWindowProps) {
  const [copied, setCopied] = useState(false)
  const lines = useMemo(() => ExportFile.lines(file.content), [file.content])
  const rows = useMemo(
    () =>
      ExportCodeLines.parse(lines.slice(0, PREVIEW_LINE_LIMIT).join('\n')).map((parts, at) => ({
        number: at + 1,
        parts: parts.reduce<{ start: number; text: string; kind?: CodePartKind }[]>((list, part) => {
          const start = list.length
            ? (list[list.length - 1]?.start ?? 0) + (list[list.length - 1]?.text.length ?? 0)
            : 0
          list.push({ ...part, start: part.kind === 'swatch' ? start - 0.5 : start })
          return list
        }, []),
      })),
    [lines],
  )

  const copy = () => {
    if (!ExportFile.copy(file.content)) return
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
        minHeight: 0,
        background: CODE_COLORS.background,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          paddingRight: 6,
          borderBottom: `1px solid ${CODE_COLORS.border}`,
          background: CODE_COLORS.bar,
          flexShrink: 0,
        }}
      >
        <span
          style={{
            padding: '8px 12px',
            borderRight: `1px solid ${CODE_COLORS.border}`,
            background: 'rgb(255 255 255 / 4%)',
            color: '#fff',
            fontFamily: 'var(--font-mono)',
            fontSize: 11,
            whiteSpace: 'nowrap',
          }}
        >
          {file.name}
        </span>
        <span style={{ flex: 1 }} />
        <button
          type="button"
          aria-label={`Copy ${file.name}`}
          title={copied ? 'Copied' : 'Copy this file'}
          onClick={copy}
          style={{
            width: 26,
            height: 26,
            border: 'none',
            borderRadius: 6,
            background: 'transparent',
            color: copied ? '#fff' : 'rgb(255 255 255 / 60%)',
            cursor: 'pointer',
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            {copied ? (
              <path d="M3.5 8.5 6.5 11.5 12.5 4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            ) : (
              <>
                <rect x="5" y="5" width="8.5" height="8.5" rx="2" stroke="currentColor" strokeWidth="1.5" />
                <path
                  d="M11 3H4.5A1.5 1.5 0 0 0 3 4.5V11"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </>
            )}
          </svg>
        </button>
      </div>
      <div
        style={{
          flex: 1,
          minHeight: 0,
          overflow: 'auto',
          padding: '10px 0',
          fontFamily: 'var(--font-mono)',
          fontSize: 11.5,
          lineHeight: '20px',
          color: CODE_COLORS.text,
          tabSize: 2,
        }}
      >
        {rows.map((row) => (
          <div key={row.number} style={{ display: 'flex', minWidth: 'max-content', minHeight: 20 }}>
            <span
              aria-hidden="true"
              style={{
                width: `${String(lines.length).length}ch`,
                boxSizing: 'content-box',
                flexShrink: 0,
                padding: '0 14px',
                textAlign: 'right',
                color: 'rgb(255 255 255 / 25%)',
                userSelect: 'none',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {row.number}
            </span>
            <span style={{ whiteSpace: 'pre', paddingRight: 20 }}>
              {row.parts.map((part) =>
                part.kind === 'swatch' ? (
                  <span
                    key={part.start}
                    aria-hidden="true"
                    style={{
                      display: 'inline-block',
                      width: 10,
                      height: 10,
                      marginRight: 4,
                      borderRadius: 2,
                      transform: 'translateY(1px)',
                      boxShadow: '0 0 0 1px rgb(255 255 255 / 20%)',
                      background: part.text,
                    }}
                  />
                ) : (
                  <span key={part.start} style={part.kind ? PART_STYLES[part.kind] : undefined}>
                    {part.text}
                  </span>
                ),
              )}
            </span>
          </div>
        ))}
        {rows.length < lines.length && (
          <div style={{ padding: '8px 14px', color: CODE_COLORS.muted, fontFamily: 'var(--font)', fontSize: 11 }}>
            Showing the first {PREVIEW_LINE_LIMIT.toLocaleString()} of {lines.length.toLocaleString()} lines. Copy and
            Download include the whole file.
          </div>
        )}
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          padding: '5px 14px',
          borderTop: `1px solid ${CODE_COLORS.border}`,
          background: CODE_COLORS.bar,
          fontFamily: 'var(--font-mono)',
          fontSize: 10.5,
          color: CODE_COLORS.muted,
          whiteSpace: 'nowrap',
          flexShrink: 0,
        }}
      >
        {warnings > 0 && (
          <span
            title="Tokens this format can't express were skipped or converted."
            style={{ color: 'oklch(82.8% 0.189 84.43)' }}
          >
            {warnings} skipped
          </span>
        )}
        <span style={{ marginLeft: 'auto' }}>{file.language}</span>
        <span>{lines.length.toLocaleString()} lines</span>
        <span>UTF-8</span>
      </div>
    </div>
  )
}
