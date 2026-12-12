/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { PageSection, SettingRow } from '@/components/page'
import { useI18n } from '@/i18n'
import { Button } from '@/ui'

interface ISettingsSignInProps {
  authMessage: string | null
  authError?: string | null
  signInNotice?: string | null
  onSignIn: () => void
}

/** Account section while signed out: the plugin works on the open file, signing in adds UISqueezy. */
export function SettingsSignIn({ authMessage, authError, signInNotice, onSignIn }: ISettingsSignInProps) {
  const { t } = useI18n()
  const notice = authMessage ? (
    <div className="uq-notice">{authMessage}</div>
  ) : authError ? (
    <div className="uq-notice uq-notice-error">
      <span>{authError}</span>
    </div>
  ) : (
    signInNotice && (
      <div className="uq-notice">
        <span>{signInNotice}</span>
      </div>
    )
  )

  return (
    <PageSection label={t('settings.account.label')}>
      <SettingRow title={t('settings.account.signedOut')} description={t('settings.signIn.description')}>
        <Button variant="outline" onClick={onSignIn} disabled={!!authMessage}>
          {t('common.signIn')}
        </Button>
      </SettingRow>
      {notice && <div style={{ padding: '0 18px 16px' }}>{notice}</div>}
    </PageSection>
  )
}
