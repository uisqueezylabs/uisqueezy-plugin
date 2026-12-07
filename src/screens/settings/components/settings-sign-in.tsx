/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { SignInPanel } from '@/components/sign-in-panel'

interface ISettingsSignInProps {
  authMessage: string | null
  authError?: string | null
  signInNotice?: string | null
  onSignIn: () => void
}

export function SettingsSignIn({ authMessage, authError, signInNotice, onSignIn }: ISettingsSignInProps) {
  const notice = authMessage ? (
    <div className="uq-notice" style={{ marginTop: 14, justifyContent: 'center' }}>
      {authMessage}
    </div>
  ) : authError ? (
    <div className="uq-notice uq-notice-error" style={{ marginTop: 14, textAlign: 'left' }}>
      <span>{authError}</span>
    </div>
  ) : (
    signInNotice && (
      <div className="uq-notice" style={{ marginTop: 14, textAlign: 'left' }}>
        <span>{signInNotice}</span>
      </div>
    )
  )

  return (
    <SignInPanel
      title="Sign in to UISqueezy"
      description="Connect your account to load projects, permissions, credits and plan limits."
      notice={notice}
      actionLabel="Sign in to UISqueezy"
      onAction={onSignIn}
    />
  )
}
