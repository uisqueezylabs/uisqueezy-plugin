/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useState } from 'react'
import type { IExportFile } from '@/types'
import { CODE_COLORS } from './export-code-window'

interface IExportFileExplorerProps {
  files: IExportFile[]
  activeKey: string
  folderName: string
  onSelect: (key: string) => void
}

const fileButton = (active: boolean, indent: number) =>
  ({
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    padding: `5px 8px 5px ${indent}px`,
    border: 'none',
    borderRadius: 6,
    background: active ? 'rgb(255 255 255 / 10%)' : 'transparent',
    color: active ? '#fff' : 'rgb(255 255 255 / 70%)',
    fontFamily: 'inherit',
    fontSize: 12,
    textAlign: 'left',
    cursor: 'pointer',
  }) as const

const name = { flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } as const

/** Generated files of the export, with per-mode files in a folder like the web app's explorer. */
export function ExportFileExplorer({ files, activeKey, folderName, onSelect }: IExportFileExplorerProps) {
  const [open, setOpen] = useState(true)
  const top = files.filter((file) => file.role !== 'mode')
  const modes = files.filter((file) => file.role === 'mode')

  return (
    <nav
      aria-label="Generated files"
      style={{
        minHeight: 0,
        overflowY: 'auto',
        background: CODE_COLORS.bar,
        borderRight: `1px solid ${CODE_COLORS.border}`,
      }}
    >
      <p style={{ padding: '12px 12px 6px', fontSize: 11, color: CODE_COLORS.muted }}>Generated files</p>
      <div style={{ padding: '0 6px 10px' }}>
        {top.map((file) => (
          <button
            key={file.key}
            type="button"
            aria-current={file.key === activeKey}
            onClick={() => onSelect(file.key)}
            style={fileButton(file.key === activeKey, 8)}
          >
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
              <path d="M4 1.5h5.5L13 5v9.5H4z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
              <path d="M9.5 1.5V5H13" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
            </svg>
            <span style={name}>{file.name}</span>
          </button>
        ))}
        {modes.length > 0 && (
          <>
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpen((value) => !value)}
              style={{ ...fileButton(false, 4), fontWeight: 600 }}
            >
              <svg
                width="10"
                height="10"
                viewBox="0 0 10 10"
                aria-hidden="true"
                style={{ flexShrink: 0, transform: open ? 'rotate(90deg)' : 'none', transition: 'transform 150ms' }}
              >
                <path
                  d="M3.5 2 6.5 5 3.5 8"
                  fill="none"
                  stroke={CODE_COLORS.muted}
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </svg>
              <svg
                width="13"
                height="13"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                style={{ flexShrink: 0, color: 'rgb(255 255 255 / 55%)' }}
              >
                <path
                  d="M1.5 4.5v8h13v-7H8L6.5 3.5h-5z"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                />
              </svg>
              <span style={name}>{folderName}</span>
              {!open && (
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'rgb(255 255 255 / 35%)' }}>
                  {modes.length}
                </span>
              )}
            </button>
            {open &&
              modes.map((file) => (
                <button
                  key={file.key}
                  type="button"
                  aria-current={file.key === activeKey}
                  onClick={() => onSelect(file.key)}
                  style={fileButton(file.key === activeKey, 34)}
                >
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'rgb(255 255 255 / 40%)' }}>#</span>
                  <span style={name}>{file.name}</span>
                </button>
              ))}
          </>
        )}
      </div>
    </nav>
  )
}
