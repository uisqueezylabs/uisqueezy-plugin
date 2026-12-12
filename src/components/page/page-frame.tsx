/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { ReactNode } from 'react'

interface IPageFrameProps {
  children: ReactNode
  /** Sticky action bar under the scrolling page (Pull / Sync, Save). */
  footer?: ReactNode
}

/** The web app's page frame: one rounded card on a dotted background that fades out downwards. */
export function PageFrame({ children, footer }: IPageFrameProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <div className="uq-page-scroll">
        <div aria-hidden="true" className="uq-page-gutter" />
        <article className="uq-page">{children}</article>
      </div>
      {footer}
    </div>
  )
}
