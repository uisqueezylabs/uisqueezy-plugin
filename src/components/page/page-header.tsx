/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { ReactNode } from 'react'

interface IPageHeaderProps {
  title: ReactNode
  description?: ReactNode
  /** Shown before the title, like the project avatar on the web app's settings page. */
  leading?: ReactNode
  actions?: ReactNode
}

/** Page title block of the web app's Overview and Project settings pages. */
export function PageHeader({ title, description, leading, actions }: IPageHeaderProps) {
  return (
    <header className="uq-page-header">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
        {leading}
        <div style={{ minWidth: 0 }}>
          <h1 className="uq-page-title">{title}</h1>
          {description && <p className="uq-page-description">{description}</p>}
        </div>
      </div>
      {actions && <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>{actions}</div>}
    </header>
  )
}
