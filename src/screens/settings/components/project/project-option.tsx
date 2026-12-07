/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IProjectSummary } from '@/types'

interface IProjectOptionProps {
  project: IProjectSummary
  active: boolean
  onSelect: () => void
  onRemove: () => void
}

export function ProjectOption({ project, active, onSelect, onRemove }: IProjectOptionProps) {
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
      <button
        type="button"
        title="Remove from this file"
        aria-label={`Remove ${project.name}`}
        onClick={onRemove}
        className="uq-btn uq-btn-outline"
        style={{ width: 36, height: 36, padding: 0, color: 'var(--mid)' }}
      >
        <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  )
}
