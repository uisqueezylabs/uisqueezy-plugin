/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useEffect, useRef, useState } from 'react'
import { ExportFormats } from '@/shared'
import type { ExportFormatId } from '@/types'

interface IExportBundleMenuProps {
  formats: ExportFormatId[]
  status: 'idle' | 'loading' | 'error'
  error: string | null
  disabled: boolean
  onDownload: (formats: ExportFormatId[]) => void
}

/** "Download ZIP": pick several formats and get every generated file in one archive, one folder per format. */
export function ExportBundleMenu({ formats, status, error, disabled, onDownload }: IExportBundleMenuProps) {
  const [open, setOpen] = useState(false)
  const [picked, setPicked] = useState<ExportFormatId[]>(formats)
  const rootRef = useRef<HTMLDivElement>(null)
  const loading = status === 'loading'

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

  const toggleMenu = () => {
    if (!open) setPicked(formats)
    setOpen(!open)
  }

  const toggle = (id: ExportFormatId) =>
    setPicked((list) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id]))

  const allPicked = picked.length === ExportFormats.all.length

  return (
    <div ref={rootRef} style={{ position: 'relative', flexShrink: 0 }}>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        disabled={disabled}
        onClick={toggleMenu}
        style={{
          height: 30,
          padding: '0 12px',
          borderRadius: 8,
          border: '1px solid var(--line)',
          background: open ? 'var(--paper-2)' : 'var(--bg)',
          color: 'var(--ink-2)',
          fontSize: 12,
          fontWeight: 700,
          fontFamily: 'inherit',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          cursor: disabled ? 'default' : 'pointer',
          opacity: disabled ? 0.5 : 1,
        }}
      >
        <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <rect x="2.5" y="2.5" width="11" height="11" rx="2" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8 2.5v2M8 6v1.5M8 9v1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        {loading ? 'Preparing ZIP…' : 'Download ZIP'}
      </button>
      {open && (
        <div
          role="dialog"
          aria-label="Download as ZIP"
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            right: 0,
            zIndex: 20,
            width: 240,
            borderRadius: 12,
            border: '1px solid var(--line)',
            background: 'var(--bg)',
            boxShadow: '0 12px 32px var(--shadow-soft)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '10px 12px',
              borderBottom: '1px solid var(--paper-3)',
            }}
          >
            <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--ink)' }}>Download as ZIP</span>
            <span
              role="img"
              title="Every file of each picked format, one folder per format. The theme and package options above apply to all of them. Your pick is saved in this Figma file."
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
          </div>
          <div style={{ padding: 6, maxHeight: 'max(120px, calc(100vh - 210px))', overflowY: 'auto' }}>
            {ExportFormats.all.map((format) => (
              <label
                key={format.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  minHeight: 30,
                  padding: '4px 8px',
                  borderRadius: 7,
                  fontSize: 12,
                  fontWeight: 600,
                  color: 'var(--ink-2)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={picked.includes(format.id)}
                  onChange={() => toggle(format.id)}
                  style={{ accentColor: 'var(--accent)', margin: 0 }}
                />
                {format.label}
              </label>
            ))}
          </div>
          {status === 'error' && error && (
            <p role="alert" style={{ padding: '0 12px 8px', fontSize: 11, color: 'var(--error)' }}>
              {error}
            </p>
          )}
          <div style={{ padding: '8px 12px 12px', borderTop: '1px solid var(--paper-3)' }}>
            <button
              type="button"
              disabled={!picked.length || loading}
              onClick={() => onDownload(picked)}
              style={{
                width: '100%',
                height: 32,
                border: 'none',
                borderRadius: 8,
                background: 'var(--primary)',
                color: 'var(--on-primary)',
                fontSize: 12,
                fontWeight: 700,
                fontFamily: 'inherit',
                cursor: picked.length && !loading ? 'pointer' : 'default',
                opacity: picked.length && !loading ? 1 : 0.5,
              }}
            >
              {loading
                ? 'Preparing ZIP…'
                : picked.length
                  ? `Download ${picked.length} format${picked.length === 1 ? '' : 's'}`
                  : 'Pick a format'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
