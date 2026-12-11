/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { X } from 'lucide-react'
import { useI18n } from '@/i18n'
import type { IProjectSummary } from '@/types'
import { Button } from '@/ui'

interface IProjectOptionProps {
  project: IProjectSummary
  active: boolean
  onSelect: () => void
  onRemove: () => void
}

export function ProjectOption({ project, active, onSelect, onRemove }: IProjectOptionProps) {
  const { t } = useI18n()
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <button
        type="button"
        aria-pressed={active}
        onClick={onSelect}
        style={{
          flex: 1,
          minWidth: 0,
          height: 36,
          padding: '0 10px',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          borderRadius: 8,
          cursor: 'pointer',
          background: 'var(--bg)',
          color: 'var(--ink)',
          textAlign: 'left',
          border: active ? '1.5px solid var(--primary)' : '1px solid var(--line)',
        }}
      >
        <span
          aria-hidden="true"
          style={{
            width: 14,
            height: 14,
            borderRadius: 999,
            flexShrink: 0,
            boxShadow: active
              ? 'inset 0 0 0 1px var(--primary), inset 0 0 0 3.5px var(--bg), inset 0 0 0 10px var(--primary)'
              : 'inset 0 0 0 1px var(--line-2)',
          }}
        />
        <span
          style={{
            flex: 1,
            minWidth: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            fontSize: 12,
            fontWeight: active ? 700 : 500,
          }}
        >
          {project.name}
        </span>
        <span style={{ fontSize: 10, color: 'var(--soft)', fontFamily: 'var(--font-mono)', flexShrink: 0 }}>
          {project.id.slice(0, 8)}
        </span>
      </button>
      <Button
        size="lg"
        variant="outline"
        title={t('settings.project.remove')}
        aria-label={t('settings.project.removeNamed', { name: project.name })}
        onClick={onRemove}
        style={{ width: 36, height: 36, padding: 0, color: 'var(--mid)' }}
      >
        <X size={12} aria-hidden="true" />
      </Button>
    </div>
  )
}
