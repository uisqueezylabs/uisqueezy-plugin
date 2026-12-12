/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { Search } from 'lucide-react'
import { type ComponentProps, forwardRef } from 'react'
import { cn } from '@/utils/cn'

/** shadcn/ui Input. */
export const Input = forwardRef<HTMLInputElement, ComponentProps<'input'>>(function Input(
  { className, type = 'text', ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      type={type}
      data-slot="input"
      className={cn(
        'h-7 w-full min-w-0 rounded-md border border-border bg-background px-2 text-[11px] text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-input focus-visible:ring-2 focus-visible:ring-ring/40 aria-invalid:border-destructive',
        className,
      )}
      {...props}
    />
  )
})

/** Search box: input with a search icon, the toolbar search of the token screens. */
export function SearchInput({ className, style, ...props }: ComponentProps<'input'>) {
  return (
    <label
      data-slot="search-input"
      style={style}
      className={cn(
        'flex h-7.5 min-w-0 items-center gap-2 rounded-lg border border-border bg-background px-2.5 text-input focus-within:border-input',
        className,
      )}
    >
      <Search className="size-3.5 shrink-0" aria-hidden="true" />
      <input
        type="search"
        className="w-full min-w-0 border-none bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
        {...props}
      />
    </label>
  )
}
