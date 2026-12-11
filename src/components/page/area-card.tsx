/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'

interface IAreaStatus {
  label: ReactNode
  /** Green, gently pulsing dot: the area is in use (tokens exist, synced). */
  on?: boolean
}

interface IAreaCardProps {
  title: ReactNode
  description: ReactNode
  icon: ReactNode
  statuses: IAreaStatus[]
  action?: { label: string; onClick: () => void }
}

/** Area card of the web app's Overview page: title, summary, status lines and the main action. */
export function AreaCard({ title, description, icon, statuses, action }: IAreaCardProps) {
  return (
    <div className="uq-area-card">
      <span aria-hidden="true" className="uq-area-icon">
        {icon}
      </span>
      <span className="uq-area-title">{title}</span>
      <span className="uq-area-description">{description}</span>
      <span
        style={{ marginTop: 12, display: 'flex', flex: 1, flexDirection: 'column', justifyContent: 'flex-end', gap: 4 }}
      >
        {statuses.map((status, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed, ordered status lines
          <span key={i} className={status.on ? 'uq-status uq-status-on' : 'uq-status'}>
            <span className="uq-status-dot" />
            {status.label}
          </span>
        ))}
      </span>
      {action && (
        <button type="button" className="uq-area-cta" onClick={action.onClick}>
          <span>{action.label}</span>
          <ArrowUpRight size={14} aria-hidden="true" className="uq-area-cta-icon" />
        </button>
      )}
    </div>
  )
}
