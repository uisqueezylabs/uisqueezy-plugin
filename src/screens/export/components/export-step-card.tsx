/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { ReactNode } from 'react'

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
    <section
      style={{
        flexShrink: 0,
        border: '1px solid var(--line)',
        borderRadius: 12,
        background: 'var(--bg)',
      }}
    >
      <header
        className="uq-dots"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '11px 14px',
          background: 'var(--bg-muted)',
          borderBottom: '1px solid var(--line)',
          borderRadius: '12px 12px 0 0',
        }}
      >
        <span
          aria-hidden="true"
          style={{
            width: 22,
            height: 22,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0,
            fontSize: 11,
            fontWeight: 800,
            background: done ? 'var(--primary)' : 'var(--bg)',
            color: done ? 'var(--on-primary)' : 'var(--mid)',
            border: done ? '1px solid var(--primary)' : '1px solid var(--line-2)',
          }}
        >
          {step}
        </span>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: '-0.01em', color: 'var(--ink)' }}>{title}</div>
          <div style={{ fontSize: 10.5, color: 'var(--mid)' }}>{subtitle}</div>
        </div>
        {aside}
      </header>
      <div style={{ padding: 14 }}>{children}</div>
    </section>
  )
}
