// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import React from 'react'
import type { IDeletionReviewItem } from '@/app/plugin/push/review'
import { mono, rowStyle } from '@/app/screens/home/components/push-review/review-styles'
import { formatDeletedSince } from '@/app/screens/home/utils/push-review'
import { plural } from '@/app/utils/string'

interface IDeletionRowProps {
  item: IDeletionReviewItem
  checked: boolean
  onToggle: () => void
}

export function DeletionRow({ item, checked, onToggle }: IDeletionRowProps) {
  const details = [item.collectionName, formatDeletedSince(item.since)].filter(Boolean).join(' · ')
  return (
    <label style={rowStyle}>
      <input type="checkbox" checked={checked} onChange={onToggle} style={{ marginTop: 2 }} aria-label={`Delete ${item.name} from Figma`} />
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ ...mono, display: 'block', fontSize: 11.5, fontWeight: 600, color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</span>
        {details && <span style={{ display: 'block', marginTop: 2, fontSize: 10.5, color: 'var(--mid)' }}>{details}</span>}
        {item.referencedBy > 0 && (
          <span style={{ display: 'block', marginTop: 2, fontSize: 10.5, color: 'var(--warning)' }}>
            {plural(item.referencedBy, 'variable refers', 'variables refer')} to it in this file.
          </span>
        )}
      </span>
    </label>
  )
}
