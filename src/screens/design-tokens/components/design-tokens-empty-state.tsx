/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { CSSProperties } from 'react'
import { useI18n } from '@/i18n'

const SOURCES = [
  { label: 'Variables', y: 34 },
  { label: 'Styles', y: 86 },
]

const OUTPUTS = [
  { label: 'CSS', code: '--color-brand', y: 26 },
  { label: 'Tailwind', code: 'bg-brand', y: 60 },
  { label: 'Figma', code: 'color/brand', y: 94 },
]

const chip: CSSProperties = {
  position: 'absolute',
  display: 'flex',
  alignItems: 'center',
  gap: 6,
  height: 26,
  padding: '0 8px',
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--border)',
  background: 'var(--bg)',
  transform: 'translateY(-50%)',
  fontSize: 10,
  fontWeight: 600,
  color: 'var(--text-highlighted)',
}

interface IDesignTokensEmptyStateProps {
  title: string
  description: string
  isPulling: boolean
  /** No button without it (the open file, not linked to UISqueezy). */
  onPull?: () => void
}

/** Empty page of the design tokens screen: where tokens come from and a Pull from Figma button. */
export function DesignTokensEmptyState({ title, description, isPulling, onPull }: IDesignTokensEmptyStateProps) {
  const { t } = useI18n()
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '36px 24px',
        textAlign: 'center',
      }}
    >
      <div aria-hidden="true" style={{ position: 'relative', width: 300, height: 120, marginBottom: 24 }}>
        <svg
          aria-hidden="true"
          viewBox="0 0 300 120"
          width="300"
          height="120"
          fill="none"
          style={{ position: 'absolute', inset: 0, overflow: 'visible' }}
        >
          {SOURCES.map((source) => (
            <path
              key={source.label}
              d={`M 78 ${source.y} C 96 ${source.y}, 94 60, 112 60`}
              stroke="var(--border-accented)"
              strokeWidth="1.25"
              strokeDasharray="3 3"
            />
          ))}
          {OUTPUTS.map((output) => (
            <path
              key={output.label}
              d={`M 188 60 C 206 60, 204 ${output.y}, 222 ${output.y}`}
              stroke="var(--border-accented)"
              strokeWidth="1.25"
              strokeDasharray="3 3"
            />
          ))}
          <circle cx="112" cy="60" r="2.5" fill="var(--text-highlighted)" />
          <circle cx="188" cy="60" r="2.5" fill="var(--text-highlighted)" />
        </svg>
        {SOURCES.map((source) => (
          <div key={source.label} style={{ ...chip, left: 0, top: source.y, width: 78 }}>
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: source.label === 'Styles' ? 8 : 2,
                border: '1.5px solid var(--text-muted)',
                flexShrink: 0,
              }}
            />
            {source.label}
          </div>
        ))}
        <div
          style={{
            position: 'absolute',
            left: 112,
            top: '50%',
            transform: 'translateY(-50%)',
            width: 76,
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
            padding: 8,
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border)',
            background: 'var(--bg)',
            boxShadow: '0 1px 3px var(--shadow-soft)',
            textAlign: 'left',
          }}
        >
          <span style={{ fontSize: 9, fontWeight: 800, color: 'var(--text-highlighted)' }}>UISqueezy</span>
          <span
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              padding: '3px 4px',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--bg-elevated)',
            }}
          >
            <span
              style={{
                width: 9,
                height: 9,
                borderRadius: 2,
                background: 'oklch(58.5% 0.233 277.12)',
                boxShadow: 'inset 0 0 0 1px var(--swatch-border)',
                flexShrink: 0,
              }}
            />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--text-highlighted)' }}>brand</span>
          </span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--text-muted)' }}>#6366F1</span>
        </div>
        {OUTPUTS.map((output) => (
          <div
            key={output.label}
            style={{
              ...chip,
              right: 0,
              top: output.y,
              width: 78,
              height: 22,
              justifyContent: 'space-between',
              background: 'var(--bg-muted)',
              fontWeight: 600,
              color: 'var(--text)',
            }}
          >
            {output.label}
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 7,
                color: 'var(--text-dimmed)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {output.code}
            </span>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-highlighted)' }}>{title}</div>
      <p style={{ margin: '6px 0 0', maxWidth: 360, fontSize: 12, lineHeight: 1.5, color: 'var(--text-muted)' }}>
        {description}
      </p>
      {onPull && (
        <button
          type="button"
          onClick={onPull}
          disabled={isPulling}
          style={{
            marginTop: 16,
            height: 32,
            padding: '0 14px',
            border: 'none',
            borderRadius: 'var(--radius-md)',
            background: 'var(--primary)',
            color: 'var(--on-primary)',
            fontSize: 12,
            fontWeight: 700,
            fontFamily: 'inherit',
            cursor: isPulling ? 'default' : 'pointer',
            opacity: isPulling ? 0.6 : 1,
          }}
        >
          {isPulling ? t('designTokens.pulling') : t('designTokens.pull')}
        </button>
      )}
    </div>
  )
}
