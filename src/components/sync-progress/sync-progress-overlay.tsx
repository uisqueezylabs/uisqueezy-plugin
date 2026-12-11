/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useEffect, useState } from 'react'
import { Logo } from '@/components/icons'
import type { SyncStage } from '@/types'
import { type ISyncStep, SyncProgress, type SyncRunKind } from '@/utils'

interface ISyncProgressOverlayProps {
  kind: SyncRunKind
  message: string
  stage: SyncStage | null
  startedAt: number
}

const WIDTH = 384
const PATH = 'M 70 24 C 140 -4, 244 52, 314 24'
const PACKETS = [
  { delay: 0, fill: 'oklch(58.5% 0.233 277.12)' },
  { delay: 0.5, fill: 'oklch(69.6% 0.17 162.48)' },
  { delay: 1, fill: 'oklch(76.9% 0.188 70.08)' },
]

const FigmaFileGlyph = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3.5" y="3.5" width="17" height="17" rx="3" stroke="var(--text-highlighted)" strokeWidth="1.6" />
    <path d="M3.5 9h17M9 9v11.5" stroke="var(--text-highlighted)" strokeWidth="1.6" />
  </svg>
)

function Node({ label, glyph, active }: { label: string; glyph: React.ReactNode; active: boolean }) {
  return (
    <div
      style={{
        width: 84,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 6,
      }}
    >
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border)',
          background: 'var(--bg)',
          display: 'grid',
          placeItems: 'center',
          boxShadow: '0 1px 3px var(--shadow-soft)',
          animation: active ? 'uq-node-pulse 1.6s ease-in-out infinite' : 'none',
        }}
      >
        {glyph}
      </div>
      <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text)' }}>{label}</span>
    </div>
  )
}

function StepIcon({ state }: { state: ISyncStep['state'] }) {
  if (state === 'done') {
    return (
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
        <circle cx="7" cy="7" r="7" fill="var(--primary)" />
        <path d="M4 7.2 6 9.2 10 5" fill="none" stroke="var(--on-primary)" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    )
  }
  if (state === 'active') {
    return (
      <svg width="14" height="14" viewBox="0 0 14 14" className="uq-spin" aria-hidden="true">
        <circle cx="7" cy="7" r="5.5" fill="none" stroke="var(--border)" strokeWidth="1.6" />
        <path
          d="M7 1.5a5.5 5.5 0 0 1 5.5 5.5"
          fill="none"
          stroke="var(--primary)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    )
  }
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      <circle
        cx="7"
        cy="7"
        r="5.5"
        fill="none"
        stroke="var(--border-accented)"
        strokeWidth="1.4"
        strokeDasharray="2 2"
      />
    </svg>
  )
}

/** Full-panel progress screen while a pull or a sync runs: the flow between the file and UISqueezy and its steps. */
export function SyncProgressOverlay({ kind, message, stage, startedAt }: ISyncProgressOverlayProps) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(timer)
  }, [])

  const steps = SyncProgress.steps(kind, stage)
  const ratio = SyncProgress.ratio(steps)
  const count = SyncProgress.countOf(message)
  const isPull = kind === 'pull'
  const file = <Node key="file" label="This file" glyph={<FigmaFileGlyph />} active={!isPull} />
  const uisqueezy = <Node key="uisqueezy" label="UISqueezy" glyph={<Logo size={26} />} active={isPull} />

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 20,
        display: 'grid',
        placeItems: 'center',
        padding: 24,
        background: 'color-mix(in oklch, var(--bg) 94%, transparent)',
        backgroundImage: 'radial-gradient(var(--dot) 1px, transparent 1px)',
        backgroundSize: '14px 14px',
        animation: 'uq-fade-in 160ms ease-out',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 420,
          borderRadius: 16,
          border: '1px solid var(--border)',
          background: 'var(--bg)',
          boxShadow: '0 12px 32px var(--shadow-soft)',
          overflow: 'hidden',
        }}
      >
        <div style={{ padding: '16px 18px 0', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              height: 20,
              padding: '0 8px',
              borderRadius: 999,
              background: 'var(--bg-elevated)',
              fontSize: 9,
              fontWeight: 800,
              letterSpacing: '0.08em',
              color: 'var(--text-highlighted)',
            }}
          >
            <span style={{ position: 'relative', width: 6, height: 6 }}>
              <span
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: 6,
                  background: 'var(--success)',
                  animation: 'uq-ping 1.4s cubic-bezier(0, 0, 0.2, 1) infinite',
                }}
              />
              <span style={{ position: 'absolute', inset: 0, borderRadius: 6, background: 'var(--success)' }} />
            </span>
            LIVE
          </span>
          <span style={{ flex: 1 }} />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>
            {SyncProgress.elapsed(now - startedAt)}
          </span>
        </div>

        <div style={{ padding: '10px 18px 0' }}>
          <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-highlighted)' }}>
            {isPull ? 'Pulling from Figma' : 'Syncing to Figma'}
          </div>
          <div style={{ marginTop: 2, fontSize: 11, color: 'var(--text-muted)' }}>
            {isPull
              ? 'Your variables and styles are on their way to UISqueezy.'
              : 'Your UISqueezy tokens are on their way to this file.'}
          </div>
        </div>

        <div style={{ position: 'relative', width: WIDTH, height: 92, margin: '14px auto 0' }} aria-hidden="true">
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${WIDTH} 92`}
            width={WIDTH}
            height="92"
            fill="none"
            style={{ position: 'absolute', inset: 0, overflow: 'visible' }}
          >
            <path d={PATH} stroke="var(--border)" strokeWidth="1.5" />
            <path
              d={PATH}
              stroke="var(--border-accented)"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              style={{ animation: 'uq-dash-flow 0.6s linear infinite' }}
            />
            {PACKETS.map((packet) => (
              <g key={packet.delay} opacity="0">
                <circle r="9" fill={packet.fill} opacity="0.18" />
                <circle r="5" fill={packet.fill} stroke="var(--bg)" strokeWidth="1.5" />
                <animateMotion
                  dur="1.5s"
                  begin={`${packet.delay}s`}
                  repeatCount="indefinite"
                  path={PATH}
                  calcMode="spline"
                  keyPoints="0;1"
                  keyTimes="0;1"
                  keySplines="0.4 0 0.2 1"
                />
                <animate
                  attributeName="opacity"
                  values="0;1;1;0"
                  keyTimes="0;0.12;0.88;1"
                  dur="1.5s"
                  begin={`${packet.delay}s`}
                  repeatCount="indefinite"
                />
              </g>
            ))}
          </svg>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
            }}
          >
            {isPull ? [file, uisqueezy] : [uisqueezy, file]}
          </div>
          {count && (
            <span
              style={{
                position: 'absolute',
                left: '50%',
                top: 62,
                transform: 'translateX(-50%)',
                padding: '2px 8px',
                borderRadius: 999,
                border: '1px solid var(--border)',
                background: 'var(--bg)',
                fontFamily: 'var(--font-mono)',
                fontSize: 10,
                color: 'var(--text-highlighted)',
                whiteSpace: 'nowrap',
              }}
            >
              {count}
            </span>
          )}
        </div>

        <div style={{ margin: '10px 18px 0', height: 3, borderRadius: 3, background: 'var(--bg-elevated)' }}>
          <div
            style={{
              width: `${Math.round(ratio * 100)}%`,
              height: '100%',
              borderRadius: 3,
              background: 'var(--primary)',
              transition: 'width 400ms ease',
            }}
          />
        </div>

        <ol style={{ listStyle: 'none', margin: 0, padding: '14px 18px', display: 'grid', gap: 9 }}>
          {steps.map((step) => (
            <li
              key={step.stage}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                fontSize: 12,
                fontWeight: step.state === 'active' ? 700 : 600,
                color: step.state === 'pending' ? 'var(--text-dimmed)' : 'var(--text-highlighted)',
              }}
            >
              <StepIcon state={step.state} />
              {step.label}
            </li>
          ))}
        </ol>

        <div
          style={{
            padding: '9px 18px',
            borderTop: '1px solid var(--border)',
            background: 'var(--bg-muted)',
            fontFamily: 'var(--font-mono)',
            fontSize: 10,
            color: 'var(--text-muted)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          › {message || (isPull ? 'Starting the pull...' : 'Starting the sync...')}
        </div>
      </div>
    </div>
  )
}
