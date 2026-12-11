/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */
import { ChevronDown } from 'lucide-react'
import { type ReactNode, useEffect, useId, useState } from 'react'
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
} from '@/components/ui'
import { EXPORT_COLOR_FORMATS, ExportFormats } from '@/shared'
import type { ExportColorFormat, IExportFormat, IExportOptions } from '@/types'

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
  const baseId = useId()
  const summary =
    picked.size === collections.length
      ? 'All collections'
      : picked.size === 1
        ? (collections.find((c) => picked.has(c.id))?.name ?? '1 collection')
        : `${picked.size} of ${collections.length} collections`

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          data-slot="select-trigger"
          aria-label={`Collections: ${summary}`}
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
              title={locked ? 'At least one collection stays in the export' : undefined}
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
        <ExportSettingRow
          title="Color format"
          info="How color values are written. Default keeps what UISqueezy writes for this format (HEX, or rgba with transparency)."
        >
          <Select
            value={colorFormat ?? DEFAULT_COLOR}
            onValueChange={(value) =>
              onChange({ colorFormat: value === DEFAULT_COLOR ? null : (value as ExportColorFormat) })
            }
          >
            <SelectTrigger aria-label="Color format">
              <SelectValue>
                {EXPORT_COLOR_FORMATS.find((item) => item.id === colorFormat)?.label ?? 'Default'}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={DEFAULT_COLOR}>Default</SelectItem>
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
        <ExportSettingRow
          title="Prefix"
          info="Added in front of every variable name and its references, for example acme gives --acme-color-primary."
        >
          <Input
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
            className="w-40 font-mono"
          />
          {!prefixValid && <span className="text-[10px] text-destructive">Lowercase letters, digits and dashes</span>}
        </ExportSettingRow>
      )}
      {collections && collections.length > 1 && (
        <ExportSettingRow
          title="Collections"
          info="Collections to include. Tokens that point to a left-out collection get its value instead of a reference."
        >
          <CollectionSelect collections={collections} picked={picked} onToggle={toggleCollection} />
        </ExportSettingRow>
      )}
      {collections && (
        <ExportSettingRow
          title="Aliases"
          info="Keep writes references between tokens (var(--…) or {…}). Resolve writes the final value of each token."
        >
          <Select
            value={options.aliases ?? 'keep'}
            onValueChange={(value) => onChange({ aliases: value as 'keep' | 'resolve' })}
          >
            <SelectTrigger aria-label="Aliases">
              <SelectValue>{options.aliases === 'resolve' ? 'Resolve values' : 'Keep references'}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="keep">Keep references</SelectItem>
              <SelectItem value="resolve">Resolve values</SelectItem>
            </SelectContent>
          </Select>
        </ExportSettingRow>
      )}
    </div>
  )
}
