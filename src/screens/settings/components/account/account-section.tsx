/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { PageSection, SettingRow } from '@/components/page'
import { useI18n } from '@/i18n'
import type { IPluginSessionUser } from '@/types'
import { Button } from '@/ui'

interface IAccountSectionProps {
  user: IPluginSessionUser | undefined
  onLogout: () => void
}

export function AccountSection({ user, onLogout }: IAccountSectionProps) {
  const { t } = useI18n()
  return (
    <PageSection label={t('settings.account.label')}>
      <SettingRow
        title={user?.name || user?.email}
        description={user?.name ? user.email : t('settings.account.signedIn')}
      >
        <Button variant="outline" onClick={onLogout}>
          {t('settings.account.signOut')}
        </Button>
      </SettingRow>
    </PageSection>
  )
}
