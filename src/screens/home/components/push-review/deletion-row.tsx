import { useI18n } from '@/i18n'
import { useId } from 'react'

// -----------------------------------------------------------------

// Copyright © 2026 UISqueezy Inc.
// Licensed under the MIT License. See LICENSE in the project root.
// -----------------------------------------------------------------

import { mono, rowStyle } from '@/screens/home/components/push-review/review-styles'
import { formatDeletedSince } from '@/screens/home/utils'
import type { IDeletionReviewItem } from '@/shared'
import { Checkbox } from '@/ui'

interface IDeletionRowProps {
  item: IDeletionReviewItem
  checked: boolean
  onToggle: () => void
}

export function DeletionRow({ item, checked, onToggle }: IDeletionRowProps) {
  const i18n = useI18n()
  const { t, tn } = i18n
  const id = useId()
  const details = [item.collectionName, formatDeletedSince(item.since, i18n, i18n.locale)].filter(Boolean).join(' · ')
  return (
    <label htmlFor={id} style={rowStyle}>
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={onToggle}
        className="mt-0.5"
        aria-label={t('review.deleteFromFigma', { name: item.name })}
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
            {tn('review.referencedBy', item.referencedBy)}
          </span>
        )}
      </span>
    </label>
  )
}
