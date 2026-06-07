import React from 'react'

declare const __PLUGIN_VERSION__: string

export function HomeFooter() {
  return (
    <div style={{ padding: '7px 12px', borderTop: '1px solid var(--line)', fontSize: 10, color: 'var(--line-2)', textAlign: 'center', flexShrink: 0 }}>
      © 2026 UISqueezy, Inc. — All rights reserved. v{__PLUGIN_VERSION__}
    </div>
  )
}
