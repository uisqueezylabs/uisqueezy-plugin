// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import type { IConflictReviewItem } from '@plugin/push/review'
import { mono, rowStyle } from '@/screens/home/components/push-review/review-styles'

interface IConflictRowProps {
  item: IConflictReviewItem
  checked: boolean
  onToggle: () => void
}

export function ConflictRow({ item, checked, onToggle }: IConflictRowProps) {
  return (
    <label style={rowStyle}>
      <input
        type="checkbox"
        checked={checked}
        onChange={onToggle}
        style={{ marginTop: 2 }}
        aria-label={`Use the UISqueezy value for ${item.name}`}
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
        <span
          style={{
            display: 'grid',
            gridTemplateColumns: 'auto 1fr',
            columnGap: 8,
            rowGap: 1,
            marginTop: 3,
            fontSize: 10.5,
          }}
        >
          <span style={{ color: 'var(--mid)' }}>Figma</span>
          <span
            style={{
              ...mono,
              color: checked ? 'var(--soft)' : 'var(--ink)',
              textDecoration: checked ? 'line-through' : 'none',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {item.figmaValue ?? 'unknown'}
          </span>
          <span style={{ color: 'var(--mid)' }}>UISqueezy</span>
          <span
            style={{
              ...mono,
              color: checked ? 'var(--ink)' : 'var(--soft)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {item.uisqueezyValue ?? 'unknown'}
          </span>
        </span>
      </span>
    </label>
  )
}
