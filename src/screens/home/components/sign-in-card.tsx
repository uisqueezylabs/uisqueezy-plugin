/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { AlertIcon, InfoIcon, Spinner } from '@/components/icons'
import { SignInPanel } from '@/components/sign-in-panel'
import type { StatusType } from '@/types'

interface ISignInCardProps {
  status: StatusType
  errorMessage: string | null
  authMessage: string | null
  signInNotice: string | null
  onSignIn: () => void
}

export function SignInCard({ status, errorMessage, authMessage, signInNotice, onSignIn }: ISignInCardProps) {
  const notice = authMessage ? (
    <div className="uq-notice" style={{ marginTop: 14, justifyContent: 'center' }}>
      <Spinner />
      {authMessage}
    </div>
  ) : status === 'error' ? (
    <div className="uq-notice uq-notice-error" style={{ marginTop: 14, textAlign: 'left' }}>
      <AlertIcon />
      <span>{errorMessage || 'Sign in failed. Please try again.'}</span>
    </div>
  ) : (
    signInNotice && (
      <div className="uq-notice" style={{ marginTop: 14, textAlign: 'left' }}>
        <InfoIcon />
        <span>{signInNotice}</span>
      </div>
    )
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
