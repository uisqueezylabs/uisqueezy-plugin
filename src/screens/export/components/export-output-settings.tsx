/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { ChevronDown } from 'lucide-react'
import { type ReactNode, useEffect, useId, useState } from 'react'
import { useI18n } from '@/i18n'
import { EXPORT_COLOR_FORMATS, ExportFormats } from '@/shared'
import type { ExportColorFormat, IExportFormat, IExportOptions } from '@/types'
import {
  Checkbox,
  InfoTooltip,
  Input,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/ui'

interface IExportOutputSettingsProps {
  format: IExportFormat
  options: IExportOptions
  /** UISqueezy collections of a design tokens project; null on the legacy model. */
  collections: { id: string; name: string }[] | null
  onChange: (patch: Partial<IExportOptions>) => void
}

const DEFAULT_COLOR = 'default'

function CollectionSelect({
  collections,
  picked,
  onToggle,
}: {
  collections: { id: string; name: string }[]
  picked: Set<string>
  onToggle: (id: string) => void
}) {
  const { t } = useI18n()
  const baseId = useId()
  const summary =
    picked.size === collections.length
      ? t('export.output.allCollections')
      : picked.size === 1
        ? (collections.find((c) => picked.has(c.id))?.name ?? t('export.output.oneCollection'))
        : t('export.output.someCollections', { picked: picked.size, total: collections.length })

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          data-slot="select-trigger"
          aria-label={t('export.output.collectionsLabel', { summary })}
          className="flex h-7 min-w-40 cursor-pointer items-center justify-between gap-2 rounded-md border border-border bg-background px-2 text-[11px] font-semibold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <span className="truncate">{summary}</span>
          <ChevronDown className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="max-h-56">
        {collections.map((collection) => {
          const on = picked.has(collection.id)
          const locked = on && picked.size === 1
          return (
            <label
              key={collection.id}
              htmlFor={`${baseId}-${collection.id}`}
              title={locked ? t('export.output.lockedCollection') : undefined}
              className="flex h-7 cursor-pointer items-center gap-2 rounded-md px-2 text-[11px] font-semibold whitespace-nowrap hover:bg-accent"
            >
              <Checkbox
                id={`${baseId}-${collection.id}`}
                checked={on}
                disabled={locked}
                onCheckedChange={() => onToggle(collection.id)}
              />
              {collection.name}
            </label>
          )
        })}
      </PopoverContent>
    </Popover>
  )
}

/** One labeled setting; the explanation lives in the info tooltip. */
export function ExportSettingRow({ title, info, children }: { title: string; info: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="flex min-w-22 items-center gap-1">
        <span className="text-[10px] font-bold whitespace-nowrap text-muted-foreground">{title}</span>
        <InfoTooltip text={info} />
      </span>
      {children}
    </div>
  )
}

/** Output settings of the export: color format, name prefix, collections and aliases. Also used by the ZIP. */
export function ExportOutputSettings({ format, options, collections, onChange }: IExportOutputSettingsProps) {
  const { t } = useI18n()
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
    <div className="flex shrink-0 flex-col gap-2.5">
      {ExportFormats.supportsColorFormat(format.id) && (
        <ExportSettingRow title={t('export.output.colorFormat')} info={t('export.output.colorFormatInfo')}>
          <Select
            value={colorFormat ?? DEFAULT_COLOR}
            onValueChange={(value) =>
              onChange({ colorFormat: value === DEFAULT_COLOR ? null : (value as ExportColorFormat) })
            }
          >
            <SelectTrigger aria-label={t('export.output.colorFormat')}>
              <SelectValue>
                {EXPORT_COLOR_FORMATS.find((item) => item.id === colorFormat)?.label ?? t('export.output.default')}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={DEFAULT_COLOR}>{t('export.output.default')}</SelectItem>
              {EXPORT_COLOR_FORMATS.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </ExportSettingRow>
      )}
      {ExportFormats.supportsPrefix(format.id) && (
        <ExportSettingRow title={t('export.output.prefix')} info={t('export.output.prefixInfo')}>
          <Input
            value={prefix}
            placeholder="acme"
            spellCheck={false}
            aria-label={t('export.output.prefix')}
            aria-invalid={!prefixValid}
            onChange={(event) => setPrefix(event.target.value)}
            onBlur={applyPrefix}
            onKeyDown={(event) => {
              if (event.key === 'Enter') applyPrefix()
            }}
            className="w-40 font-mono"
          />
          {!prefixValid && <span className="text-[10px] text-destructive">{t('export.output.prefixInvalid')}</span>}
        </ExportSettingRow>
      )}
      {collections && collections.length > 1 && (
        <ExportSettingRow title={t('export.output.collections')} info={t('export.output.collectionsInfo')}>
          <CollectionSelect collections={collections} picked={picked} onToggle={toggleCollection} />
        </ExportSettingRow>
      )}
      {collections && (
        <ExportSettingRow title={t('export.output.aliases')} info={t('export.output.aliasesInfo')}>
          <Select
            value={options.aliases ?? 'keep'}
            onValueChange={(value) => onChange({ aliases: value as 'keep' | 'resolve' })}
          >
            <SelectTrigger aria-label={t('export.output.aliases')}>
              <SelectValue>
                {options.aliases === 'resolve' ? t('export.output.resolve') : t('export.output.keep')}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="keep">{t('export.output.keep')}</SelectItem>
              <SelectItem value="resolve">{t('export.output.resolve')}</SelectItem>
            </SelectContent>
          </Select>
        </ExportSettingRow>
      )}
    </div>
  )
}
