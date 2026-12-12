/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { ReactNode } from 'react'

interface IDevEmptyStateProps {
  icon: ReactNode
  title: string
  description?: string
  action?: ReactNode
}

/** Centered note for an empty Dev Mode tab. */
export function DevEmptyState({ icon, title, description, action }: IDevEmptyStateProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 px-6 py-10 text-center">
      <span className="flex size-10 items-center justify-center rounded-xl border border-border bg-muted text-muted-foreground [&_svg]:size-4.5">
        {icon}
      </span>
      <p className="text-[13px] font-bold text-foreground">{title}</p>
      {description && <p className="max-w-[260px] text-[11px] leading-relaxed text-muted-foreground">{description}</p>}
      {action}
    </div>
  )
}
