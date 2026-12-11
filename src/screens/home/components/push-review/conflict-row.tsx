import { useI18n } from '@/i18n'
import { useId } from 'react'

// -----------------------------------------------------------------

// Copyright © 2026 UISqueezy Inc.
// Licensed under the MIT License. See LICENSE in the project root.
// -----------------------------------------------------------------

import { mono, rowStyle } from '@/screens/home/components/push-review/review-styles'
import type { IConflictReviewItem } from '@/shared'
import { Checkbox } from '@/ui'

interface IConflictRowProps {
  item: IConflictReviewItem
  checked: boolean
  onToggle: () => void
}

export function ConflictRow({ item, checked, onToggle }: IConflictRowProps) {
  const { t } = useI18n()
  const id = useId()
  return (
    <label htmlFor={id} style={rowStyle}>
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={onToggle}
        className="mt-0.5"
        aria-label={t('review.useValueFor', { name: item.name })}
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
