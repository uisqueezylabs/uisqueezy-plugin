/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { AlertIcon, InfoIcon, Spinner } from '@/components/icons'
import { SignInPanel } from '@/components/sign-in-panel'
import { useI18n } from '@/i18n'
import type { StatusType } from '@/types'

interface ISignInCardProps {
  status: StatusType
  errorMessage: string | null
  authMessage: string | null
  signInNotice: string | null
  onSignIn: () => void
}

export function SignInCard({ status, errorMessage, authMessage, signInNotice, onSignIn }: ISignInCardProps) {
  const { t } = useI18n()
  const notice = authMessage ? (
    <div className="uq-notice" style={{ marginTop: 14, justifyContent: 'center' }}>
      <Spinner />
      {authMessage}
    </div>
  ) : status === 'error' ? (
    <div className="uq-notice uq-notice-error" style={{ marginTop: 14, textAlign: 'left' }}>
      <AlertIcon />
      <span>{errorMessage || t('home.signIn.failed')}</span>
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
      title={t('home.signIn.title')}
      description={t('home.signIn.description')}
      notice={notice}
      actionLabel={status === 'error' && !authMessage ? t('common.tryAgain') : t('common.signIn')}
      onAction={onSignIn}
    />
  )
}
