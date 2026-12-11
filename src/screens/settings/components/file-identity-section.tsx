/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useState } from 'react'
import { SectionLabel } from '@/screens/settings/components/section-label'

interface IFileIdentitySectionProps {
  onRenew: () => void
}

/**
 * For a duplicated Figma file: a copy keeps the original's UISqueezy file id, so both would share
 * one set of links. Renewing gives this file its own id; the next sync links it from scratch.
 */
export function FileIdentitySection({ onRenew }: IFileIdentitySectionProps) {
  const [confirming, setConfirming] = useState(false)
  const button = {
    height: 28,
    padding: '0 10px',
    borderRadius: 7,
    fontSize: 11,
    fontWeight: 700,
    fontFamily: 'inherit',
    cursor: 'pointer',
  } as const

  return (
    <>
      <SectionLabel>This Figma file</SectionLabel>
      <div style={{ padding: '10px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <p style={{ margin: 0, fontSize: 11.5, color: 'var(--mid)', lineHeight: 1.45 }}>
          Duplicated this file? Treat it as a new file so its variables and styles get their own links in UISqueezy.
        </p>
        {confirming ? (
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              onClick={() => {
                onRenew()
                setConfirming(false)
              }}
              style={{ ...button, border: 'none', background: 'var(--accent)', color: 'var(--bg)' }}
            >
              Treat as new file
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              style={{ ...button, border: '1px solid var(--line)', background: 'var(--bg)', color: 'var(--ink-2)' }}
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            style={{
              ...button,
              alignSelf: 'flex-start',
              border: '1px solid var(--line)',
              background: 'var(--bg)',
              color: 'var(--ink-2)',
            }}
          >
            Treat this file as a new file
          </button>
        )}
      </div>
    </>
  )
}
