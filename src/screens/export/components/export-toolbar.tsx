/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { ArrowLeft, Check, Copy, Download } from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import type { IExportFormat } from '@/types'

interface IExportToolbarProps {
  format: IExportFormat
  canSave: boolean
  onCopy: () => boolean
  onDownload: () => void
  onBack: () => void
  children?: ReactNode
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

/** Header of the generated export: back to the settings, the format and the Copy / Download actions. */
export function ExportToolbar({ format, canSave, onCopy, onDownload, onBack, children }: IExportToolbarProps) {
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
      <button
        type="button"
        onClick={onBack}
        title="Back to format and settings"
        style={{
          ...button,
          padding: '0 10px 0 8px',
          border: '1px solid var(--line)',
          background: 'var(--bg)',
          color: 'var(--ink-2)',
          cursor: 'pointer',
        }}
      >
        <ArrowLeft size={14} aria-hidden="true" />
        Settings
      </button>
      <span style={{ width: 1, height: 18, background: 'var(--line)', flexShrink: 0 }} />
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
      <div style={{ flex: 1 }} />
      {children}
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
        {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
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
        <Download size={14} aria-hidden="true" />
        Download
      </button>
    </div>
  )
}
