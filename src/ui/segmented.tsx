/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface ISegmentedProps<T extends string> {
  value: T
  items: Array<{ value: T; label: ReactNode }>
  onChange: (value: T) => void
  'aria-label'?: string
  className?: string
}

/** Segmented tabs: one of a few views of the same panel (Dev Mode tabs). */
export function Segmented<T extends string>({
  value,
  items,
  onChange,
  className,
  'aria-label': label,
}: ISegmentedProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={label}
      data-slot="segmented"
      className={cn('inline-flex h-8 items-center gap-0.5 rounded-lg bg-muted p-0.5', className)}
    >
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          role="tab"
          data-slot="segmented-item"
          aria-selected={item.value === value}
          onClick={() => onChange(item.value)}
          className={cn(
            'h-7 cursor-pointer rounded-md px-2.5 text-[11px] font-bold text-muted-foreground transition-colors hover:text-foreground',
            item.value === value && 'bg-background text-foreground shadow-sm',
          )}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}
