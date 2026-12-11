/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react'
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

const field: CSSProperties = {
  height: 28,
  minWidth: 160,
  padding: '0 8px',
  borderRadius: 7,
  border: '1px solid var(--line)',
  background: 'var(--bg)',
  color: 'var(--ink-2)',
  fontSize: 11,
  fontWeight: 600,
  fontFamily: 'inherit',
  cursor: 'pointer',
}

function CollectionSelect({
  collections,
  picked,
  onToggle,
}: {
  collections: { id: string; name: string }[]
  picked: Set<string>
  onToggle: (id: string) => void
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !rootRef.current?.contains(event.target as Node))
        setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])
  const summary =
    picked.size === collections.length
      ? 'All collections'
      : picked.size === 1
        ? (collections.find((c) => picked.has(c.id))?.name ?? '1 collection')
        : `${picked.size} of ${collections.length} collections`

  return (
    <div ref={rootRef} style={{ position: 'relative' }}>
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`Collections: ${summary}`}
        onClick={() => setOpen(!open)}
        style={{ ...field, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}
      >
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{summary}</span>
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" style={{ flexShrink: 0 }}>
          <path
            d="M2.5 3.75 5 6.25 7.5 3.75"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      </button>
      {open && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            zIndex: 20,
            minWidth: '100%',
            maxHeight: 220,
            overflowY: 'auto',
            padding: 6,
            borderRadius: 10,
            border: '1px solid var(--line)',
            background: 'var(--bg)',
            boxShadow: '0 12px 32px var(--shadow-soft)',
          }}
        >
          {collections.map((collection) => {
            const on = picked.has(collection.id)
            return (
              <label
                key={collection.id}
                title={on && picked.size === 1 ? 'At least one collection stays in the export' : undefined}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  minHeight: 28,
                  padding: '4px 8px',
                  borderRadius: 6,
                  fontSize: 12,
                  fontWeight: 600,
                  color: 'var(--ink-2)',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                <input
                  type="checkbox"
                  checked={on}
                  disabled={on && picked.size === 1}
                  onChange={() => onToggle(collection.id)}
                  style={{ accentColor: 'var(--accent)', margin: 0 }}
                />
                {collection.name}
              </label>
            )
          })}
        </div>
      )}
    </div>
  )
}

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
          <select
            aria-label="Color format"
            value={colorFormat ?? ''}
            onChange={(event) => onChange({ colorFormat: (event.target.value || null) as ExportColorFormat | null })}
            style={field}
          >
            <option value="">Default</option>
            {EXPORT_COLOR_FORMATS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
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
              width: 160,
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
          <CollectionSelect collections={collections} picked={picked} onToggle={toggleCollection} />
        </Row>
      )}
      {collections && (
        <Row
          title="Aliases"
          info="Keep writes references between tokens (var(--…) or {…}). Resolve writes the final value of each token."
        >
          <select
            aria-label="Aliases"
            value={options.aliases ?? 'keep'}
            onChange={(event) => onChange({ aliases: event.target.value as 'keep' | 'resolve' })}
            style={field}
          >
            <option value="keep">Keep references</option>
            <option value="resolve">Resolve values</option>
          </select>
        </Row>
      )}
    </div>
  )
}
