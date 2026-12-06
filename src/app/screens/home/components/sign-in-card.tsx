// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import React from 'react'
import type { StatusType } from '@/app/types'
import { AlertIcon, InfoIcon, Logo, Spinner } from '@/app/components/icons'

interface ISignInCardProps {
  status: StatusType
  errorMessage: string | null
  authMessage: string | null
  signInNotice: string | null
  onSignIn: () => void
}

export function SignInCard({ status, errorMessage, authMessage, signInNotice, onSignIn }: ISignInCardProps) {
  return (
    <div className="uq-dots" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: 'var(--bg-muted)' }}>
      <div style={{ width: '100%', maxWidth: 340, background: 'var(--bg)', border: '1px solid var(--line)', borderRadius: 12, padding: 24, textAlign: 'center', boxShadow: '0 14px 28px -18px var(--shadow-soft)' }}>
        <div style={{ display: 'flex', justifyContent: 'center' }}><Logo size={36} /></div>
        <div style={{ marginTop: 14, fontSize: 15, fontWeight: 700, letterSpacing: '-0.01em', color: 'var(--ink)' }}>Connect UISqueezy</div>
        <div style={{ marginTop: 6, fontSize: 11.5, lineHeight: 1.55, color: 'var(--mid)' }}>
          Sign in to choose a project and sync its design tokens to Figma Variables.
        </div>
        {authMessage ? (
          <div className="uq-notice" style={{ marginTop: 14, justifyContent: 'center' }}><Spinner />{authMessage}</div>
        ) : status === 'error' ? (
          <div className="uq-notice uq-notice-error" style={{ marginTop: 14, textAlign: 'left' }}><AlertIcon /><span>{errorMessage || 'Sign in failed. Please try again.'}</span></div>
        ) : signInNotice && (
          <div className="uq-notice" style={{ marginTop: 14, textAlign: 'left' }}><InfoIcon /><span>{signInNotice}</span></div>
        )}
        <button className="uq-btn uq-btn-primary" style={{ marginTop: 16, width: '100%' }} onClick={onSignIn}>
          {status === 'error' && !authMessage ? 'Try again' : 'Sign in to UISqueezy'}
        </button>
      </div>
    </div>
  )
}
