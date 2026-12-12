/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { ChevronRight, File, Folder } from 'lucide-react'
import { useState } from 'react'
import { useI18n } from '@/i18n'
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
  const { t } = useI18n()
  const [open, setOpen] = useState(true)
  const top = files.filter((file) => file.role !== 'mode')
  const modes = files.filter((file) => file.role === 'mode')

  return (
    <nav
      aria-label={t('export.files.generated')}
      style={{
        minHeight: 0,
        overflowY: 'auto',
        background: CODE_COLORS.bar,
        borderRight: `1px solid ${CODE_COLORS.border}`,
      }}
    >
      <p style={{ padding: '12px 12px 6px', fontSize: 11, color: CODE_COLORS.muted }}>{t('export.files.generated')}</p>
      <div style={{ padding: '0 6px 10px' }}>
        {top.map((file) => (
          <button
            key={file.key}
            type="button"
            aria-current={file.key === activeKey}
            onClick={() => onSelect(file.key)}
            style={fileButton(file.key === activeKey, 8)}
          >
            <File size={12} aria-hidden="true" style={{ flexShrink: 0 }} />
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
              <ChevronRight
                size={12}
                color={CODE_COLORS.muted}
                aria-hidden="true"
                style={{ flexShrink: 0, transform: open ? 'rotate(90deg)' : 'none', transition: 'transform 150ms' }}
              />
              <Folder size={13} aria-hidden="true" style={{ flexShrink: 0, color: 'rgb(255 255 255 / 55%)' }} />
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
