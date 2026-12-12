/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useI18n } from '@/i18n'
import type { ISettingsState } from '@/screens/settings/types'
import { Button } from '@/ui'

interface ISettingsActionsProps {
  state: ISettingsState
  hasProject: boolean
  onSave: () => void
  onSaveAndSync: () => void
}

export function SettingsActions({ state, hasProject, onSave, onSaveAndSync }: ISettingsActionsProps) {
  const { t } = useI18n()
  const title = state.syncGate.message ?? undefined
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'flex-end',
        gap: 8,
        padding: '10px 16px',
        borderTop: '1px solid var(--line)',
        flexShrink: 0,
      }}
    >
      {state.saveOnly ? (
        <Button size="lg" onClick={onSave} disabled={!hasProject} title={title}>
          {t('settings.actions.save')}
        </Button>
      ) : (
        <Button size="lg" onClick={onSaveAndSync} disabled={!state.canSync} title={title}>
          {t('settings.actions.saveAndSync')}
        </Button>
      )}
    </div>
  )
}
