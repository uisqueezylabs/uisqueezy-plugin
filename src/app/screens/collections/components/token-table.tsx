// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import React from 'react'
import type { IFigmaCollectionToken } from '@/app/types'
import { MODULE_LABELS, isColorValue } from '@/app/screens/collections/utils/collection-tokens'

const TOKEN_GRID_COLUMNS = 'minmax(180px, 1.2fr) 92px minmax(120px, 0.8fr) 74px'

export function TokenTableHeader() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: TOKEN_GRID_COLUMNS, gap: 10, padding: '9px 14px', borderBottom: '1px solid var(--line)', color: 'var(--ink)', fontSize: 11, fontWeight: 800, background: 'var(--paper)' }}>
      <span>Name</span>
      <span>Module</span>
      <span>Value</span>
      <span>Type</span>
    </div>
  )
}

export function TokenRow({ token }: { token: IFigmaCollectionToken }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: TOKEN_GRID_COLUMNS, gap: 10, alignItems: 'center', minHeight: 38, padding: '6px 14px', borderBottom: '1px solid var(--paper-2)', fontSize: 11, color: 'var(--ink-2)' }}>
      <span title={token.name} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: 'var(--font-mono)' }}>{token.name}</span>
      <span style={{ justifySelf: 'start', border: '1px solid var(--line)', borderRadius: 6, padding: '2px 6px', background: 'var(--paper-3)', color: 'var(--ink-2)', fontSize: 10, fontWeight: 700 }}>{MODULE_LABELS[token.module]}</span>
      <span title={String(token.value ?? '')} style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: 'var(--font-mono)' }}>
        {isColorValue(token) && <span style={{ width: 16, height: 16, borderRadius: 4, border: '1px solid var(--line)', background: String(token.value), flexShrink: 0 }} />}
        {token.value ?? '-'}
      </span>
      <span style={{ color: 'var(--soft)', fontSize: 10, fontWeight: 700 }}>{token.resolvedType || token.unit || '-'}</span>
    </div>
  )
}

export function TokenTableSkeleton() {
  return (
    <div>
      {[...Array(8)].map((_, index) => (
        <div
          key={index}
          style={{
            display: 'grid',
            gridTemplateColumns: TOKEN_GRID_COLUMNS,
            gap: 10,
            alignItems: 'center',
            minHeight: 38,
            padding: '6px 14px',
            borderBottom: '1px solid var(--paper-2)',
          }}
        >
          <div style={{ height: 10, borderRadius: 4, background: 'var(--paper-3)', maxWidth: `${55 + (index % 3) * 15}%` }} />
          <div style={{ height: 18, width: 56, borderRadius: 6, background: 'var(--paper-3)' }} />
          <div style={{ height: 10, borderRadius: 4, background: 'var(--paper-2)', maxWidth: '60%' }} />
          <div style={{ height: 10, width: 36, borderRadius: 4, background: 'var(--paper-2)' }} />
        </div>
      ))}
    </div>
  )
}
