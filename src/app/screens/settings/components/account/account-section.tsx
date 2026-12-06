// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import React from 'react'
import type { IPluginSessionUser } from '@/app/types'
import { Avatar } from '@/app/components/avatar'
import { SectionLabel } from '@/app/screens/settings/components/section-label'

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
          <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name || user?.email}</div>
          {user?.name && <div style={{ fontSize: 11, color: 'var(--mid)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</div>}
        </div>
        <button className="uq-btn uq-btn-outline" style={{ height: 30 }} onClick={onLogout}>Sign out</button>
      </div>
    </>
  )
}
