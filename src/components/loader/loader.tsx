/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { CSSProperties } from 'react'
import { Logo } from '@/components/icons'

interface ILoaderProps {
  label: string
  /** Second line under the label. */
  caption?: string
}

/** Branded loader for a screen or panel that waits for data: the logo inside an orbiting ring. */
export function Loader({ label, caption }: ILoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 14,
        padding: 32,
        textAlign: 'center',
        animation: 'uq-fade-in 160ms ease-out',
      }}
    >
      <div style={{ position: 'relative', width: 52, height: 52, display: 'grid', placeItems: 'center' }}>
        <span
          aria-hidden="true"
          style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '3px solid var(--bg-elevated)' }}
        />
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            background: 'conic-gradient(from 0deg, transparent 0deg, var(--primary) 300deg, transparent 360deg)',
            WebkitMask: 'radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 3px))',
            mask: 'radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 3px))',
            animation: 'uq-orbit 1s linear infinite',
          }}
        />
        <Logo size={26} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-highlighted)' }}>{label}</span>
        {caption && <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{caption}</span>}
      </div>
    </div>
  )
}

interface ISkeletonProps {
  width?: CSSProperties['width']
  height?: CSSProperties['height']
  radius?: number
  style?: CSSProperties
}

/** Placeholder block with a moving shine, for rows and lists that are loading. */
export function Skeleton({ width = '100%', height = 10, radius = 4, style }: ISkeletonProps) {
  return (
    <span
      aria-hidden="true"
      style={{
        display: 'block',
        width,
        height,
        borderRadius: radius,
        background: 'linear-gradient(90deg, var(--bg-elevated) 0%, var(--bg-muted) 50%, var(--bg-elevated) 100%)',
        backgroundSize: '200% 100%',
        animation: 'uq-shimmer 1.4s ease-in-out infinite',
        ...style,
      }}
    />
  )
}
