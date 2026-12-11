/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { type CSSProperties, useMemo } from 'react'
import { ExportFile, ExportHighlighter, type HighlightKind, PREVIEW_LINE_LIMIT } from '@/screens/export/utils'
import type { ExportLanguage } from '@/types'

interface IExportPreviewProps {
  content: string
  language: ExportLanguage
  warnings: number
}

const COLORS: Record<HighlightKind, CSSProperties> = {
  plain: { color: 'var(--ink-2)' },
  comment: { color: 'var(--soft)', fontStyle: 'italic' },
  string: { color: 'var(--success)' },
  key: { color: 'var(--ink)', fontWeight: 600 },
  variable: { color: 'var(--ink)', fontWeight: 600 },
  number: { color: 'var(--warning)' },
  color: { color: 'var(--ink)' },
  keyword: { color: 'var(--mid)', fontWeight: 700 },
}

/** Read-only view of the exported file with line numbers; very long files show their first lines. */
export function ExportPreview({ content, language, warnings }: IExportPreviewProps) {
  const lines = useMemo(() => ExportFile.lines(content), [content])
  const shown = useMemo(() => lines.slice(0, PREVIEW_LINE_LIMIT).map((text, at) => ({ number: at + 1, text })), [lines])
  const gutter = `${String(lines.length).length + 1}ch`

  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      <div
        style={{
          flex: 1,
          minHeight: 0,
          overflow: 'auto',
          background: 'var(--bg-muted)',
          fontFamily: 'var(--font-mono)',
          fontSize: 11,
          lineHeight: '18px',
          tabSize: 2,
          padding: '10px 0',
        }}
      >
        {shown.map((line) => (
          <div key={line.number} style={{ display: 'flex', whiteSpace: 'pre', minWidth: 'max-content' }}>
            <span
              aria-hidden="true"
              style={{
                width: gutter,
                flexShrink: 0,
                padding: '0 10px 0 12px',
                boxSizing: 'content-box',
                textAlign: 'right',
                color: 'var(--soft)',
                userSelect: 'none',
              }}
            >
              {line.number}
            </span>
            <span style={{ paddingRight: 16 }}>
              {ExportHighlighter.line(line.text, language).map((segment) => (
                <span key={segment.start} style={COLORS[segment.kind]}>
                  {segment.kind === 'color' && segment.text.startsWith('#') && (
                    <span
                      aria-hidden="true"
                      style={{
                        display: 'inline-block',
                        width: 9,
                        height: 9,
                        marginRight: 4,
                        borderRadius: 2,
                        verticalAlign: '-1px',
                        border: '1px solid var(--swatch-border)',
                        background: segment.text,
                      }}
                    />
                  )}
                  {segment.text}
                </span>
              ))}
            </span>
          </div>
        ))}
        {shown.length < lines.length && (
          <div style={{ padding: '8px 12px', color: 'var(--mid)', fontFamily: 'var(--font)', fontSize: 11 }}>
            Showing the first {PREVIEW_LINE_LIMIT.toLocaleString()} of {lines.length.toLocaleString()} lines. Copy and
            Download include the whole file.
          </div>
        )}
      </div>
      <div
        style={{
          height: 30,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '0 12px',
          borderTop: '1px solid var(--line)',
          background: 'var(--bg)',
          fontSize: 10,
          fontWeight: 600,
          color: 'var(--mid)',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
        }}
      >
        <span>{lines.length.toLocaleString()} lines</span>
        <span>{ExportFile.size(content)}</span>
        {warnings > 0 && (
          <span
            title="Tokens this format can't express were skipped or converted."
            style={{
              padding: '1px 7px',
              borderRadius: 999,
              background: 'var(--warning-bg)',
              color: 'var(--warning)',
              fontWeight: 700,
            }}
          >
            {warnings} skipped
          </span>
        )}
        <div style={{ flex: 1 }} />
        <span title="UISqueezy renders this file from your project, so the CLI, MCP and web app give the same output.">
          Same as CLI and MCP
        </span>
      </div>
    </div>
  )
}
