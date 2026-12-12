/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { Check, Copy } from 'lucide-react'
import type { ReactNode } from 'react'
import { useI18n } from '@/i18n'
import { Badge, Button, Tooltip, TooltipContent, TooltipTrigger } from '@/ui'

interface IDevTokenRowProps {
  /** Small line above the name (the layer field in Inspect). */
  label?: ReactNode
  name: string
  value: string
  swatch?: string
  cssName: string
  remote?: boolean
  copied: boolean
  onCopy: (text: string) => void
}

/** One token in Dev Mode: name, value with swatch, and the CSS name to copy. */
export function DevTokenRow({ label, name, value, swatch, cssName, remote, copied, onCopy }: IDevTokenRowProps) {
  const { t } = useI18n()
  return (
    <div className="flex items-center gap-2 border-t border-border px-3 py-2 first:border-t-0">
      {swatch !== undefined && (
        <span
          aria-hidden="true"
          className="size-5 shrink-0 rounded-md border border-border"
          style={{ background: swatch }}
        />
      )}
      <div className="min-w-0 flex-1">
        {label && <p className="truncate text-[10px] text-muted-foreground">{label}</p>}
        <p className="flex min-w-0 items-center gap-1.5">
          <span className="truncate font-mono text-[11px] font-semibold text-foreground" title={name}>
            {name}
          </span>
          {remote && <Badge variant="outline">{t('devMode.inspect.library')}</Badge>}
        </p>
        {cssName && <p className="truncate font-mono text-[10px] text-muted-foreground">{cssName}</p>}
      </div>
      <span className="max-w-[40%] shrink-0 truncate font-mono text-[11px] text-muted-foreground" title={value}>
        {value}
      </span>
      {cssName && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-7"
              aria-label={t('devMode.inspect.copyName', { name: cssName })}
              onClick={() => onCopy(cssName)}
            >
              {copied ? <Check /> : <Copy />}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {copied ? t('devMode.inspect.copied') : t('devMode.inspect.copyName', { name: cssName })}
          </TooltipContent>
        </Tooltip>
      )}
    </div>
  )
}
