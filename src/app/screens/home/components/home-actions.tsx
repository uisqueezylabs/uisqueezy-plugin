// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import React from 'react'
import { PullIcon, Spinner, SyncIcon } from '@/app/components/icons'
import type { IHomeState } from '@/app/screens/home/types'

interface IHomeActionsProps {
  state: IHomeState
  onPull: () => void
  onSync: () => void
}

export function HomeActions({ state, onPull, onSync }: IHomeActionsProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8, padding: '10px 16px', borderTop: '1px solid var(--line)', flexShrink: 0 }}>
      <button className="uq-btn uq-btn-outline" onClick={onPull} disabled={state.disablePull} title={state.pullGate.message ?? undefined}>
        {state.isPulling ? <Spinner /> : <PullIcon />}
        {state.isPulling ? 'Pulling…' : 'Pull from Figma'}
      </button>
      <button className="uq-btn uq-btn-primary" onClick={onSync} disabled={state.disableSync} title={state.syncGate.message ?? undefined}>
        {state.isSyncing ? <Spinner /> : <SyncIcon />}
        {state.isSyncing ? 'Syncing…' : 'Sync to Figma'}
      </button>
    </div>
  )
}
