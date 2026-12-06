// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import React from 'react'
import type { ISettingsState } from '@/app/screens/settings/types'

interface ISettingsActionsProps {
  state: ISettingsState
  hasProject: boolean
  onSave: () => void
  onSaveAndSync: () => void
}

export function SettingsActions({ state, hasProject, onSave, onSaveAndSync }: ISettingsActionsProps) {
  const title = state.syncGate.message ?? undefined
  return (
    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '10px 16px', borderTop: '1px solid var(--line)', flexShrink: 0 }}>
      {state.saveOnly ? (
        <button className="uq-btn uq-btn-primary" onClick={onSave} disabled={!hasProject} title={title}>Save</button>
      ) : (
        <button className="uq-btn uq-btn-primary" onClick={onSaveAndSync} disabled={!state.canSync} title={title}>Save &amp; sync</button>
      )}
    </div>
  )
}
