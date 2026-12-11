import { useId } from 'react'

// -----------------------------------------------------------------

// Copyright © 2026 UISqueezy Inc.
// Licensed under the MIT License. See LICENSE in the project root.
// -----------------------------------------------------------------

import { mono, rowStyle } from '@/screens/home/components/push-review/review-styles'
import { formatDeletedSince } from '@/screens/home/utils'
import type { IDeletionReviewItem } from '@/shared'
import { Checkbox } from '@/ui'
import { plural } from '@/utils'

interface IDeletionRowProps {
  item: IDeletionReviewItem
  checked: boolean
  onToggle: () => void
}

export function DeletionRow({ item, checked, onToggle }: IDeletionRowProps) {
  const id = useId()
  const details = [item.collectionName, formatDeletedSince(item.since)].filter(Boolean).join(' · ')
  return (
    <label htmlFor={id} style={rowStyle}>
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={onToggle}
        className="mt-0.5"
        aria-label={`Delete ${item.name} from Figma`}
      />
      <span style={{ flex: 1, minWidth: 0 }}>
        <span
          style={{
            ...mono,
            display: 'block',
            fontSize: 11.5,
            fontWeight: 600,
            color: 'var(--ink)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {item.name}
        </span>
        {details && (
          <span style={{ display: 'block', marginTop: 2, fontSize: 10.5, color: 'var(--mid)' }}>{details}</span>
        )}
        {item.referencedBy > 0 && (
          <span style={{ display: 'block', marginTop: 2, fontSize: 10.5, color: 'var(--warning)' }}>
            {plural(item.referencedBy, 'variable refers', 'variables refer')} to it in this file.
          </span>
        )}
      </span>
    </label>
  )
}
