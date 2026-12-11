/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { PullIcon, Spinner, SyncIcon } from '@/components/icons'
import { useI18n } from '@/i18n'
import type { IHomeState } from '@/screens/home/types'
import { Button } from '@/ui'

interface IHomeActionsProps {
  state: IHomeState
  onPull: () => void
  onSync: () => void
}

export function HomeActions({ state, onPull, onSync }: IHomeActionsProps) {
  const { t } = useI18n()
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
      <Button
        size="lg"
        variant="outline"
        onClick={onPull}
        disabled={state.disablePull}
        title={state.pullGate.message ?? undefined}
      >
        {state.isPulling ? <Spinner /> : <PullIcon />}
        {state.isPulling ? t('home.actions.pulling') : t('home.actions.pull')}
      </Button>
      <Button size="lg" onClick={onSync} disabled={state.disableSync} title={state.syncGate.message ?? undefined}>
        {state.isSyncing ? <Spinner /> : <SyncIcon />}
        {state.isSyncing ? t('home.actions.syncing') : t('home.actions.sync')}
      </Button>
    </div>
  )
}
