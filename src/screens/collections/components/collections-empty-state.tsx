/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

interface ICollectionsEmptyStateProps {
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
}

export function CollectionsEmptyState({ title, description, actionLabel, onAction }: ICollectionsEmptyStateProps) {
  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        textAlign: 'center',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, maxWidth: 260 }}>
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: 12,
            background: 'var(--paper-3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--soft)',
          }}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <ellipse cx="10" cy="4.5" rx="6.5" ry="2.5" stroke="currentColor" strokeWidth="1.4" />
            <path d="M3.5 4.5v5c0 1.38 2.91 2.5 6.5 2.5s6.5-1.12 6.5-2.5v-5" stroke="currentColor" strokeWidth="1.4" />
            <path d="M3.5 9.5v5c0 1.38 2.91 2.5 6.5 2.5s6.5-1.12 6.5-2.5v-5" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </div>
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-2)' }}>{title}</span>
        <span style={{ fontSize: 11, color: 'var(--soft)', lineHeight: 1.5 }}>{description}</span>
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            style={{
              marginTop: 4,
              border: 'none',
              borderRadius: 8,
              background: 'var(--accent)',
              color: 'var(--on-primary)',
              padding: '7px 18px',
              fontSize: 12,
              fontWeight: 700,
              fontFamily: 'inherit',
              cursor: 'pointer',
            }}
          >
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  )
}
