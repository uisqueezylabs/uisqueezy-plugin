/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { ISettingsState } from '@/screens/settings/types'

interface ISettingsActionsProps {
  state: ISettingsState
  hasProject: boolean
  onSave: () => void
  onSaveAndSync: () => void
}

export function SettingsActions({ state, hasProject, onSave, onSaveAndSync }: ISettingsActionsProps) {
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
        <button type="button" className="uq-btn uq-btn-primary" onClick={onSave} disabled={!hasProject} title={title}>
          Save
        </button>
      ) : (
        <button
          type="button"
          className="uq-btn uq-btn-primary"
          onClick={onSaveAndSync}
          disabled={!state.canSync}
          title={title}
        >
          Save &amp; sync
        </button>
      )}
    </div>
  )
}
