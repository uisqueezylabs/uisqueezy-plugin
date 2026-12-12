/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { cva, type VariantProps } from 'class-variance-authority'
import { type ComponentProps, forwardRef } from 'react'
import { cn } from '@/utils/cn'

/** shadcn/ui badge variants. */
export const badgeVariants = cva(
  'inline-flex w-fit shrink-0 items-center gap-1 whitespace-nowrap rounded-md border px-1.5 py-px text-[10px] font-bold [&_svg]:size-3',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary text-primary-foreground',
        secondary: 'border-transparent bg-secondary text-secondary-foreground',
        outline: 'border-border text-foreground',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

/** shadcn/ui Badge. */
/** Forwards its ref so it can be a Radix trigger (`TooltipTrigger asChild`). */
export const Badge = forwardRef<HTMLSpanElement, ComponentProps<'span'> & VariantProps<typeof badgeVariants>>(
  function Badge({ className, variant, ...props }, ref) {
    return <span ref={ref} data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />
  },
)
