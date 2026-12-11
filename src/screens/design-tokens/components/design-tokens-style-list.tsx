/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IDesignTokenStyleView } from '@/types'
import { SyncBadge } from './sync-badge'

interface IDesignTokensStyleListProps {
  styles: IDesignTokenStyleView[]
  onCopy: (value: string) => void
  copiedValue: string | null
}

export function DesignTokensStyleList({ styles, onCopy, copiedValue }: IDesignTokensStyleListProps) {
  if (!styles.length) {
    return <div style={{ padding: 24, fontSize: 12, color: 'var(--soft)', textAlign: 'center' }}>No styles found.</div>
  }
  return (
    <div>
      {styles.map((style) => (
        <button
          type="button"
          key={style.styleId}
          title={style.description || `Copy ${style.name}`}
          onClick={() => onCopy(style.name)}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            minHeight: 52,
            padding: '8px 14px',
            border: 'none',
            borderBottom: '1px solid var(--paper-2)',
            background: copiedValue === style.name ? 'var(--accent-2)' : 'transparent',
            textAlign: 'left',
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          {style.kind === 'TEXT' ? (
            <span
              style={{
                width: 44,
                flexShrink: 0,
                color: 'var(--ink-2)',
                textAlign: 'center',
                overflow: 'hidden',
                ...style.preview,
                fontSize: style.preview.fontSize ? `min(${style.preview.fontSize}, 22px)` : undefined,
              }}
            >
              Ag
            </span>
          ) : (
            <span
              style={{
                width: 28,
                height: 28,
                margin: '0 8px',
                borderRadius: 6,
                background: 'var(--bg)',
                border: '1px solid var(--paper-3)',
                flexShrink: 0,
                ...style.preview,
              }}
            />
          )}
          <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0, flex: 1 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: 'var(--ink-2)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {style.name}
              </span>
              <SyncBadge state={style.syncState} />
            </span>
            <span
              style={{
                fontSize: 10,
                color: 'var(--soft)',
                fontFamily: 'var(--font-mono)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {style.summary}
            </span>
          </span>
        </button>
      ))}
    </div>
  )
}
