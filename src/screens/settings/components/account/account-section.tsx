/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { Avatar } from '@/components/avatar'
import { SectionLabel } from '@/screens/settings/components/section-label'
import type { IPluginSessionUser } from '@/types'
import { Button } from '@/ui'

interface IAccountSectionProps {
  user: IPluginSessionUser | undefined
  onLogout: () => void
}

export function AccountSection({ user, onLogout }: IAccountSectionProps) {
  return (
    <>
      <SectionLabel first>Account</SectionLabel>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px' }}>
        <Avatar name={user?.name || user?.email} size={32} fontSize={12} round />
        <div style={{ minWidth: 0, flex: 1 }}>
          <div
            style={{
              fontSize: 12.5,
              fontWeight: 700,
              color: 'var(--ink)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {user?.name || user?.email}
          </div>
          {user?.name && (
            <div
              style={{
                fontSize: 11,
                color: 'var(--mid)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {user.email}
            </div>
          )}
        </div>
        <Button size="lg" variant="outline" style={{ height: 30 }} onClick={onLogout}>
          Sign out
        </Button>
      </div>
    </>
  )
}
