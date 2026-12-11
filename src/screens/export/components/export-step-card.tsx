/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */
import type { ReactNode } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui'
import { cn } from '@/utils/cn'

interface IExportStepCardProps {
  step: number
  title: string
  subtitle: string
  done?: boolean
  aside?: ReactNode
  children: ReactNode
}

/** A numbered step of the export flow, in the card style of the Home screen. */
export function ExportStepCard({ step, title, subtitle, done = false, aside, children }: IExportStepCardProps) {
  return (
    <Card>
      <CardHeader className="uq-dots">
        <span
          aria-hidden="true"
          className={cn(
            'grid size-5.5 shrink-0 place-items-center rounded-full border text-[11px] font-extrabold',
            done
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-input bg-background text-muted-foreground',
          )}
        >
          {step}
        </span>
        <div className="min-w-0 flex-1">
          <CardTitle>{title}</CardTitle>
          <CardDescription>{subtitle}</CardDescription>
        </div>
        {aside}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}
