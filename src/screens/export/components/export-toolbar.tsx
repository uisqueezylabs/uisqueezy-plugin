/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */
import { ArrowLeft, Check, Copy, Download } from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { Button, InfoTooltip } from '@/components/ui'
import type { IExportFormat } from '@/types'

interface IExportToolbarProps {
  format: IExportFormat
  canSave: boolean
  onCopy: () => boolean
  onDownload: () => void
  onBack: () => void
  children?: ReactNode
}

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
    <div className="flex h-12 min-w-0 shrink-0 items-center gap-2 border-b border-border bg-background px-3 py-1.5">
      <Button variant="outline" className="pr-2.5 pl-2" title="Back to format and settings" onClick={onBack}>
        <ArrowLeft aria-hidden="true" />
        Settings
      </Button>
      <span className="h-4.5 w-px shrink-0 bg-border" />
      <span className="text-xs font-extrabold whitespace-nowrap text-foreground">{format.label}</span>
      <InfoTooltip text={format.description} />
      <div className="flex-1" />
      {children}
      <Button variant="outline" disabled={!canSave} onClick={copy} className={copied ? 'text-(--success)' : undefined}>
        {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        {copied ? 'Copied' : 'Copy'}
      </Button>
      <Button disabled={!canSave} onClick={onDownload}>
        <Download aria-hidden="true" />
        Download
      </Button>
    </div>
  )
}
