/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useEffect, useRef, useState } from 'react'
import type { IExportFormat } from '@/types'

interface IExportToolbarProps {
  format: IExportFormat
  fileName: string
  canSave: boolean
  onCopy: () => boolean
  onDownload: () => void
}

const button = {
  height: 30,
  padding: '0 12px',
  borderRadius: 8,
  fontSize: 12,
  fontWeight: 700,
  fontFamily: 'inherit',
  display: 'flex',
  alignItems: 'center',
  gap: 6,
  flexShrink: 0,
} as const

/** File name and the Copy / Download actions of the export screen. */
export function ExportToolbar({ format, fileName, canSave, onCopy, onDownload }: IExportToolbarProps) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>()
  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = () => {
    if (!onCopy()) return
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div
      style={{
        height: 48,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '7px 12px',
        borderBottom: '1px solid var(--line)',
        background: 'var(--bg)',
        minWidth: 0,
      }}
    >
      <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--ink)', whiteSpace: 'nowrap' }}>{format.label}</span>
      <span
        role="img"
        title={format.description}
        aria-label={format.description}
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
          flexShrink: 0,
        }}
      >
        i
      </span>
      <span
        title={fileName}
        style={{
          minWidth: 0,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          padding: '3px 8px',
          borderRadius: 6,
          background: 'var(--paper-3)',
          color: 'var(--ink-2)',
          fontSize: 10,
          fontFamily: 'var(--font-mono)',
        }}
      >
        {fileName}
      </span>
      <div style={{ flex: 1 }} />
      <button
        type="button"
        onClick={copy}
        disabled={!canSave}
        style={{
          ...button,
          border: '1px solid var(--line)',
          background: 'var(--bg)',
          color: copied ? 'var(--success)' : 'var(--ink-2)',
          cursor: canSave ? 'pointer' : 'default',
          opacity: canSave ? 1 : 0.5,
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
        {copied ? 'Copied' : 'Copy'}
      </button>
      <button
        type="button"
        onClick={onDownload}
        disabled={!canSave}
        style={{
          ...button,
          border: 'none',
          background: 'var(--primary)',
          color: 'var(--on-primary)',
          cursor: canSave ? 'pointer' : 'default',
          opacity: canSave ? 1 : 0.5,
        }}
      >
        <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M8 2.5v8M4.5 7 8 10.5 11.5 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M3 13h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        Download
      </button>
    </div>
  )
}
