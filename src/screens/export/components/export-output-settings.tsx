/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { type CSSProperties, type ReactNode, useEffect, useState } from 'react'
import { EXPORT_COLOR_FORMATS, ExportFormats } from '@/shared'
import type { ExportColorFormat, IExportFormat, IExportOptions } from '@/types'

interface IExportOutputSettingsProps {
  format: IExportFormat
  options: IExportOptions
  /** UISqueezy collections of a design tokens project; null on the legacy model. */
  collections: { id: string; name: string }[] | null
  onChange: (patch: Partial<IExportOptions>) => void
}

const label: CSSProperties = { fontSize: 10, fontWeight: 700, color: 'var(--mid)', whiteSpace: 'nowrap' }

const chip = (on: boolean): CSSProperties => ({
  height: 24,
  padding: '0 9px',
  borderRadius: 999,
  border: on ? '1px solid var(--accent)' : '1px solid var(--line-2)',
  background: on ? 'var(--accent)' : 'var(--bg)',
  color: on ? 'var(--on-accent)' : 'var(--mid)',
  fontSize: 11,
  fontWeight: 700,
  fontFamily: 'inherit',
  cursor: 'pointer',
  whiteSpace: 'nowrap',
})

function InfoTip({ text }: { text: string }) {
  return (
    <span
      role="img"
      title={text}
      aria-label={text}
      style={{
        width: 14,
        height: 14,
        borderRadius: '50%',
        border: '1px solid var(--line-2)',
        color: 'var(--mid)',
        fontSize: 9,
        fontWeight: 800,
        display: 'grid',
        placeItems: 'center',
        cursor: 'help',
        flexShrink: 0,
      }}
    >
      i
    </span>
  )
}

function Row({ title, info, children }: { title: string; info: string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
      <span style={{ display: 'flex', alignItems: 'center', gap: 4, minWidth: 88 }}>
        <span style={label}>{title}</span>
        <InfoTip text={info} />
      </span>
      {children}
    </div>
  )
}

/** Output settings of the export: color format, name prefix, collections and aliases. Also used by the ZIP. */
export function ExportOutputSettings({ format, options, collections, onChange }: IExportOutputSettingsProps) {
  const [prefix, setPrefix] = useState(options.prefix ?? '')
  useEffect(() => setPrefix(options.prefix ?? ''), [options.prefix])
  const prefixValid = ExportFormats.isPrefix(prefix)
  const applyPrefix = () => {
    const next = prefix.trim().replace(/-+$/, '')
    if (prefixValid && next !== (options.prefix ?? '')) onChange({ prefix: next })
  }

  const colorFormat: ExportColorFormat | null = options.colorFormat ?? null
  const picked = new Set(options.collections ?? collections?.map((c) => c.id) ?? [])
  const toggleCollection = (id: string) => {
    if (!collections) return
    const next = new Set(picked)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    if (!next.size) return
    const ids = collections.map((c) => c.id).filter((c) => next.has(c))
    onChange({ collections: ids.length === collections.length ? null : ids })
  }

  return (
    <div
      style={{
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        padding: '10px 12px',
        borderBottom: '1px solid var(--line)',
        background: 'var(--bg)',
      }}
    >
      {ExportFormats.supportsColorFormat(format.id) && (
        <Row
          title="Color format"
          info="How color values are written. Default keeps what UISqueezy writes for this format (HEX, or rgba with transparency)."
        >
          <button
            type="button"
            aria-pressed={!colorFormat}
            onClick={() => onChange({ colorFormat: null })}
            style={chip(!colorFormat)}
          >
            Default
          </button>
          {EXPORT_COLOR_FORMATS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={colorFormat === item.id}
              onClick={() => onChange({ colorFormat: item.id })}
              style={chip(colorFormat === item.id)}
            >
              {item.label}
            </button>
          ))}
        </Row>
      )}
      {ExportFormats.supportsPrefix(format.id) && (
        <Row
          title="Prefix"
          info="Added in front of every variable name and its references, for example acme gives --acme-color-primary."
        >
          <input
            value={prefix}
            placeholder="acme"
            spellCheck={false}
            aria-label="Prefix"
            aria-invalid={!prefixValid}
            onChange={(event) => setPrefix(event.target.value)}
            onBlur={applyPrefix}
            onKeyDown={(event) => {
              if (event.key === 'Enter') applyPrefix()
            }}
            style={{
              height: 26,
              width: 140,
              padding: '0 8px',
              borderRadius: 7,
              border: `1px solid ${prefixValid ? 'var(--line)' : 'var(--error)'}`,
              background: 'var(--bg)',
              color: 'var(--ink-2)',
              fontSize: 11,
              fontFamily: 'var(--font-mono)',
              outline: 'none',
            }}
          />
          {!prefixValid && (
            <span style={{ fontSize: 10, color: 'var(--error)' }}>Lowercase letters, digits and dashes</span>
          )}
        </Row>
      )}
      {collections && collections.length > 1 && (
        <Row
          title="Collections"
          info="Collections to include. Tokens that point to a left-out collection get its value instead of a reference."
        >
          {collections.map((collection) => {
            const on = picked.has(collection.id)
            return (
              <button
                key={collection.id}
                type="button"
                aria-pressed={on}
                title={on && picked.size === 1 ? 'At least one collection stays in the export' : undefined}
                onClick={() => toggleCollection(collection.id)}
                style={chip(on)}
              >
                {collection.name}
              </button>
            )
          })}
        </Row>
      )}
      {collections && (
        <Row
          title="Aliases"
          info="Keep writes references between tokens (var(--…) or {…}). Resolve writes the final value of each token."
        >
          {(['keep', 'resolve'] as const).map((mode) => {
            const on = (options.aliases ?? 'keep') === mode
            return (
              <button
                key={mode}
                type="button"
                aria-pressed={on}
                onClick={() => onChange({ aliases: mode })}
                style={chip(on)}
              >
                {mode === 'keep' ? 'Keep references' : 'Resolve values'}
              </button>
            )
          })}
        </Row>
      )}
    </div>
  )
}
