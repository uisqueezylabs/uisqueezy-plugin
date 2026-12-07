/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { PullIcon, Spinner, SyncIcon } from '@/components/icons'
import type { IHomeState } from '@/screens/home/types'

interface IHomeActionsProps {
  state: IHomeState
  onPull: () => void
  onSync: () => void
}

export function HomeActions({ state, onPull, onSync }: IHomeActionsProps) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: 8,
        padding: '10px 16px',
        borderTop: '1px solid var(--line)',
        flexShrink: 0,
      }}
    >
      <button
        type="button"
        className="uq-btn uq-btn-outline"
        onClick={onPull}
        disabled={state.disablePull}
        title={state.pullGate.message ?? undefined}
      >
        {state.isPulling ? <Spinner /> : <PullIcon />}
        {state.isPulling ? 'Pulling…' : 'Pull from Figma'}
      </button>
      <button
        type="button"
        className="uq-btn uq-btn-primary"
        onClick={onSync}
        disabled={state.disableSync}
        title={state.syncGate.message ?? undefined}
      >
        {state.isSyncing ? <Spinner /> : <SyncIcon />}
        {state.isSyncing ? 'Syncing…' : 'Sync to Figma'}
      </button>
    </div>
  )
}
