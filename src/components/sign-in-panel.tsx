/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type React from 'react'
import { Logo } from '@/components/icons'
import { LanguageSelect } from '@/components/language-select'
import { Button } from '@/ui'

interface ISignInPanelProps {
  title: string
  description: string
  /** Progress, error or hint shown above the button. */
  notice?: React.ReactNode
  actionLabel: string
  onAction: () => void
}

/** Full-screen card asking the user to sign in. */
export function SignInPanel({ title, description, notice, actionLabel, onAction }: ISignInPanelProps) {
  return (
    <div
      className="uq-dots"
      style={{
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        background: 'var(--bg-muted)',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 340,
          background: 'var(--bg)',
          border: '1px solid var(--line)',
          borderRadius: 12,
          padding: 24,
          textAlign: 'center',
          boxShadow: '0 14px 28px -18px var(--shadow-soft)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <Logo size={36} />
        </div>
        <div style={{ marginTop: 14, fontSize: 15, fontWeight: 700, letterSpacing: '-0.01em', color: 'var(--ink)' }}>
          {title}
        </div>
        <div style={{ marginTop: 6, fontSize: 11.5, lineHeight: 1.55, color: 'var(--mid)' }}>{description}</div>
        {notice}
        <Button size="lg" style={{ marginTop: 16, width: '100%' }} onClick={onAction}>
          {actionLabel}
        </Button>
        <div style={{ marginTop: 14, display: 'flex', justifyContent: 'center' }}>
          <LanguageSelect className="w-40 border-transparent bg-transparent shadow-none" />
        </div>
      </div>
    </div>
  )
}
