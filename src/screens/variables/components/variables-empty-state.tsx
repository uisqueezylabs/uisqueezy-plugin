/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

interface IVariablesSignInStateProps {
  onSignIn?: () => void
}

export function VariablesSignInState({ onSignIn }: IVariablesSignInStateProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        gap: 12,
        padding: '0 24px',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: 12,
          background: 'var(--paper-3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <rect x="4" y="9" width="12" height="9" rx="2" stroke="var(--soft)" strokeWidth="1.5" />
          <path d="M7 9V6.5a3 3 0 0 1 6 0V9" stroke="var(--soft)" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-2)' }}>Sign in to view tokens</span>
        <span style={{ fontSize: 11, color: 'var(--soft)', lineHeight: 1.5 }}>
          Connect your UISqueezy account to browse design tokens.
        </span>
      </div>
      {onSignIn && (
        <button
          type="button"
          onClick={onSignIn}
          style={{
            marginTop: 4,
            padding: '7px 18px',
            borderRadius: 8,
            background: 'var(--accent)',
            color: 'var(--on-primary)',
            border: 'none',
            cursor: 'pointer',
            fontSize: 12,
            fontWeight: 600,
            fontFamily: 'inherit',
          }}
        >
          Sign In
        </button>
      )}
    </div>
  )
}

const LOADING_ROWS = [0, 1, 2, 3, 4]

export function VariablesLoadingState() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      {LOADING_ROWS.map((i) => (
        <div
          key={i}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '7px 12px',
            borderBottom: '1px solid var(--paper-2)',
          }}
        >
          <div style={{ width: 28, height: 28, borderRadius: 6, background: 'var(--paper-3)', flexShrink: 0 }} />
          <div
            style={{
              flex: 1,
              height: 10,
              borderRadius: 4,
              background: 'var(--paper-3)',
              maxWidth: `${60 + (i % 3) * 15}%`,
            }}
          />
          <div style={{ width: 36, height: 10, borderRadius: 4, background: 'var(--paper-2)', flexShrink: 0 }} />
        </div>
      ))}
    </div>
  )
}

export function VariablesNoTokensState() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        gap: 10,
        padding: '0 24px',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: 12,
          background: 'var(--paper-3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <rect
            x="3"
            y="3"
            width="14"
            height="14"
            rx="3"
            stroke="var(--soft)"
            strokeWidth="1.5"
            strokeDasharray="3 2"
          />
        </svg>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-2)' }}>No tokens found</span>
        <span style={{ fontSize: 11, color: 'var(--soft)', lineHeight: 1.5 }}>
          Sync from UISqueezy or pull from Figma to populate this collection.
        </span>
      </div>
    </div>
  )
}
