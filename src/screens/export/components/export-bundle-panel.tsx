/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */
import { FileArchive, LoaderCircle } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { Button, Checkbox, InfoTooltip } from '@/components/ui'
import { ExportFormats } from '@/shared'
import type { ExportFormatId } from '@/types'
import { cn } from '@/utils/cn'

interface IExportBundlePanelProps {
  formats: ExportFormatId[]
  status: 'idle' | 'loading' | 'error'
  error: string | null
  onDownload: (formats: ExportFormatId[]) => void
}

/** Download several formats as one ZIP, one folder per format, with the settings of this export. */
export function ExportBundlePanel({ formats, status, error, onDownload }: IExportBundlePanelProps) {
  const [picked, setPicked] = useState<ExportFormatId[]>(formats)
  const baseId = useId()
  useEffect(() => setPicked(formats), [formats])
  const loading = status === 'loading'
  const allPicked = picked.length === ExportFormats.all.length
  const toggle = (id: ExportFormatId) =>
    setPicked((list) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id]))

  return (
    <section
      aria-label="Download as ZIP"
      className="flex shrink-0 flex-col gap-2 border-t border-border bg-background px-3.5 pt-2.5 pb-3"
    >
      <div className="flex min-w-0 items-center gap-2">
        <FileArchive className="size-3.5 text-muted-foreground" aria-hidden="true" />
        <span className="text-xs font-bold text-foreground">Download as ZIP</span>
        <InfoTooltip text="Every file of each picked format, one folder per format, with the settings of this export. Your pick is saved in this Figma file." />
        <span className="flex-1" />
        <Button
          variant="link"
          size="sm"
          className="px-0"
          onClick={() => setPicked(allPicked ? [] : ExportFormats.all.map((format) => format.id))}
        >
          {allPicked ? 'Clear' : 'Select all'}
        </Button>
        <Button variant="outline" disabled={!picked.length || loading} onClick={() => onDownload(picked)}>
          {loading ? <LoaderCircle className="uq-spin" aria-hidden="true" /> : <FileArchive aria-hidden="true" />}
          {loading
            ? 'Preparing ZIP…'
            : picked.length
              ? `Download ${picked.length} format${picked.length === 1 ? '' : 's'}`
              : 'Pick a format'}
        </Button>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {ExportFormats.all.map((format) => {
          const on = picked.includes(format.id)
          return (
            <label
              key={format.id}
              htmlFor={`${baseId}-${format.id}`}
              className={cn(
                'flex h-6.5 cursor-pointer items-center gap-1.5 rounded-md border px-2 text-[11px] font-semibold transition-colors',
                on ? 'border-primary bg-accent text-foreground' : 'border-border bg-background text-muted-foreground',
              )}
            >
              <Checkbox id={`${baseId}-${format.id}`} checked={on} onCheckedChange={() => toggle(format.id)} />
              {format.label}
            </label>
          )
        })}
      </div>
      {status === 'error' && error && (
        <p role="alert" className="text-[11px] text-destructive">
          {error}
        </p>
      )}
    </section>
  )
}
