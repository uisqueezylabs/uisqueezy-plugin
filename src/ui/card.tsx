/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { ComponentProps } from 'react'
import { cn } from '@/utils/cn'

/** shadcn/ui Card. */
export function Card({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card"
      className={cn('flex shrink-0 flex-col rounded-xl border border-border bg-card text-card-foreground', className)}
      {...props}
    />
  )
}

/** Header row of a card. */
export function CardHeader({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-header"
      className={cn('flex items-center gap-2.5 rounded-t-xl border-b border-border bg-muted px-3.5 py-2.5', className)}
      {...props}
    />
  )
}

/** Title of a card. */
export function CardTitle({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-title" className={cn('text-[13px] font-bold tracking-tight', className)} {...props} />
}

/** Line under the card title. */
export function CardDescription({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div data-slot="card-description" className={cn('text-[10.5px] text-muted-foreground', className)} {...props} />
  )
}

/** Body of a card. */
export function CardContent({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="card-content" className={cn('p-3.5', className)} {...props} />
}
