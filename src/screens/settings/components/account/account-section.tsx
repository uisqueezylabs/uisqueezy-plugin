/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { PageSection, SettingRow } from '@/components/page'
import type { IPluginSessionUser } from '@/types'
import { Button } from '@/ui'

interface IAccountSectionProps {
  user: IPluginSessionUser | undefined
  onLogout: () => void
}

export function AccountSection({ user, onLogout }: IAccountSectionProps) {
  return (
    <PageSection label="Account">
      <SettingRow title={user?.name || user?.email} description={user?.name ? user.email : 'Signed in to UISqueezy'}>
        <Button variant="outline" onClick={onLogout}>
          Sign out
        </Button>
      </SettingRow>
    </PageSection>
  )
}
