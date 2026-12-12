/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { ReactNode } from 'react'

interface IPageSectionProps {
  label: ReactNode
  children: ReactNode
}

/** A titled band of the page; the label strip matches the web app's section labels. */
export function PageSection({ label, children }: IPageSectionProps) {
  return (
    <section>
      <h2 className="uq-section-label">{label}</h2>
      {children}
    </section>
  )
}

interface ISettingRowProps {
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
}

/** Setting row of the web app's settings pages: label and help on the left, the control on the right. */
export function SettingRow({ title, description, children }: ISettingRowProps) {
  return (
    <div className="uq-row">
      <div style={{ minWidth: 0 }}>
        <p className="uq-row-title">{title}</p>
        {description && <p className="uq-row-description">{description}</p>}
      </div>
      {children && <div style={{ minWidth: 0 }}>{children}</div>}
    </div>
  )
}
