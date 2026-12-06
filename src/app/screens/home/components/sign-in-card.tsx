// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import React from 'react'
import type { StatusType } from '@/app/types'
import { AlertIcon, InfoIcon, Spinner } from '@/app/components/icons'
import { SignInPanel } from '@/app/components/sign-in-panel'

interface ISignInCardProps {
  status: StatusType
  errorMessage: string | null
  authMessage: string | null
  signInNotice: string | null
  onSignIn: () => void
}

export function SignInCard({ status, errorMessage, authMessage, signInNotice, onSignIn }: ISignInCardProps) {
  const notice = authMessage ? (
    <div className="uq-notice" style={{ marginTop: 14, justifyContent: 'center' }}><Spinner />{authMessage}</div>
  ) : status === 'error' ? (
    <div className="uq-notice uq-notice-error" style={{ marginTop: 14, textAlign: 'left' }}><AlertIcon /><span>{errorMessage || 'Sign in failed. Please try again.'}</span></div>
  ) : signInNotice && (
    <div className="uq-notice" style={{ marginTop: 14, textAlign: 'left' }}><InfoIcon /><span>{signInNotice}</span></div>
  )

  return (
    <SignInPanel
      title="Connect UISqueezy"
      description="Sign in to choose a project and sync its design tokens to Figma Variables."
      notice={notice}
      actionLabel={status === 'error' && !authMessage ? 'Try again' : 'Sign in to UISqueezy'}
      onAction={onSignIn}
    />
  )
}
