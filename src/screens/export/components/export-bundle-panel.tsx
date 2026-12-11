/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { FileArchive, LoaderCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ExportFormats } from '@/shared'
import type { ExportFormatId } from '@/types'

interface IExportBundlePanelProps {
  formats: ExportFormatId[]
  status: 'idle' | 'loading' | 'error'
  error: string | null
  onDownload: (formats: ExportFormatId[]) => void
}

/** Download several formats as one ZIP, one folder per format, with the settings of this export. */
export function ExportBundlePanel({ formats, status, error, onDownload }: IExportBundlePanelProps) {
  const [picked, setPicked] = useState<ExportFormatId[]>(formats)
  useEffect(() => setPicked(formats), [formats])
  const loading = status === 'loading'
  const allPicked = picked.length === ExportFormats.all.length
  const toggle = (id: ExportFormatId) =>
    setPicked((list) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id]))

  return (
    <section
      aria-label="Download as ZIP"
      style={{
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        padding: '10px 14px 12px',
        borderTop: '1px solid var(--line)',
        background: 'var(--bg)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
        <FileArchive size={14} color="var(--mid)" aria-hidden="true" />
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink)' }}>Download as ZIP</span>
        <span
          role="img"
          title="Every file of each picked format, one folder per format, with the settings of this export. Your pick is saved in this Figma file."
          aria-label="About the ZIP download"
          style={{
            width: 15,
            height: 15,
            borderRadius: '50%',
            border: '1px solid var(--line-2)',
            color: 'var(--mid)',
            fontSize: 9,
            fontWeight: 800,
            display: 'grid',
            placeItems: 'center',
            cursor: 'help',
          }}
        >
          i
        </span>
        <span style={{ flex: 1 }} />
        <button
          type="button"
          onClick={() => setPicked(allPicked ? [] : ExportFormats.all.map((format) => format.id))}
          style={{
            border: 'none',
            background: 'transparent',
            color: 'var(--accent)',
            fontSize: 11,
            fontWeight: 700,
            fontFamily: 'inherit',
            cursor: 'pointer',
            padding: 0,
          }}
        >
          {allPicked ? 'Clear' : 'Select all'}
        </button>
        <button
          type="button"
          className="uq-btn uq-btn-outline"
          disabled={!picked.length || loading}
          onClick={() => onDownload(picked)}
          style={{ height: 30, fontSize: 12 }}
        >
          {loading ? (
            <LoaderCircle size={14} className="uq-spin" aria-hidden="true" />
          ) : (
            <FileArchive size={14} aria-hidden="true" />
          )}
          {loading
            ? 'Preparing ZIP…'
            : picked.length
              ? `Download ${picked.length} format${picked.length === 1 ? '' : 's'}`
              : 'Pick a format'}
        </button>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {ExportFormats.all.map((format) => {
          const on = picked.includes(format.id)
          return (
            <label
              key={format.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                height: 26,
                padding: '0 9px',
                borderRadius: 7,
                border: on ? '1px solid var(--accent)' : '1px solid var(--line)',
                background: on ? 'var(--accent-2)' : 'var(--bg)',
                color: on ? 'var(--accent)' : 'var(--ink-2)',
                fontSize: 11,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={on}
                onChange={() => toggle(format.id)}
                style={{ accentColor: 'var(--accent)', margin: 0 }}
              />
              {format.label}
            </label>
          )
        })}
      </div>
      {status === 'error' && error && (
        <p role="alert" style={{ margin: 0, fontSize: 11, color: 'var(--error)' }}>
          {error}
        </p>
      )}
    </section>
  )
}
