// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import React, { useMemo, useState } from 'react'
import type { IConflictReviewItem, IDeletionReviewItem, IPushDecisions, IPushReview } from '../plugin/push/review'

interface IPushReviewPanelProps {
  review: IPushReview
  onApply: (decisions: IPushDecisions) => void
  onCancel: () => void
  onPullFirst: () => void
  canPull: boolean
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

const sectionStyle: React.CSSProperties = { border: '1px solid var(--line)', borderRadius: 12, overflow: 'hidden' }
const headStyle: React.CSSProperties = { display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 12px', background: 'var(--bg-muted)', borderBottom: '1px solid var(--line)' }
const rowStyle: React.CSSProperties = { display: 'flex', alignItems: 'flex-start', gap: 10, padding: '8px 12px', borderTop: '1px solid var(--line)', cursor: 'pointer' }
const mono: React.CSSProperties = { fontFamily: 'var(--font-mono)' }

function toggle(set: Set<string>, id: string): Set<string> {
  const next = new Set(set)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  return next
}

function SelectAll({ total, selected, onChange, label }: { total: number; selected: number; onChange: (all: boolean) => void; label: string }) {
  const all = selected === total
  return (
    <button onClick={() => onChange(!all)} style={{ background: 'none', border: 'none', color: 'var(--ink)', fontSize: 11, fontWeight: 700, cursor: 'pointer', padding: 0, whiteSpace: 'nowrap' }}>
      {all ? 'Clear all' : label}
    </button>
  )
}

function formatSince(since: string | null): string {
  if (!since) return ''
  const date = new Date(since)
  return Number.isNaN(date.getTime()) ? '' : `deleted ${date.toLocaleDateString()}`
}

function ConflictRow({ item, checked, onToggle }: { item: IConflictReviewItem; checked: boolean; onToggle: () => void }) {
  return (
    <label style={rowStyle}>
      <input type="checkbox" checked={checked} onChange={onToggle} style={{ marginTop: 2 }} aria-label={`Use the UISqueezy value for ${item.name}`} />
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ ...mono, display: 'block', fontSize: 11.5, fontWeight: 600, color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</span>
        <span style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', columnGap: 8, rowGap: 1, marginTop: 3, fontSize: 10.5 }}>
          <span style={{ color: 'var(--mid)' }}>Figma</span>
          <span style={{ ...mono, color: checked ? 'var(--soft)' : 'var(--ink)', textDecoration: checked ? 'line-through' : 'none', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.figmaValue ?? 'unknown'}</span>
          <span style={{ color: 'var(--mid)' }}>UISqueezy</span>
          <span style={{ ...mono, color: checked ? 'var(--ink)' : 'var(--soft)', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.uisqueezyValue ?? 'unknown'}</span>
        </span>
      </span>
    </label>
  )
}

function DeletionRow({ item, checked, onToggle }: { item: IDeletionReviewItem; checked: boolean; onToggle: () => void }) {
  const details = [item.collectionName, formatSince(item.since)].filter(Boolean).join(' · ')
  return (
    <label style={rowStyle}>
      <input type="checkbox" checked={checked} onChange={onToggle} style={{ marginTop: 2 }} aria-label={`Delete ${item.name} from Figma`} />
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ ...mono, display: 'block', fontSize: 11.5, fontWeight: 600, color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</span>
        {details && <span style={{ display: 'block', marginTop: 2, fontSize: 10.5, color: 'var(--mid)' }}>{details}</span>}
        {item.referencedBy > 0 && (
          <span style={{ display: 'block', marginTop: 2, fontSize: 10.5, color: 'var(--warning)' }}>
            {plural(item.referencedBy, 'variable refers', 'variables refer')} to it in this file.
          </span>
        )}
      </span>
    </label>
  )
}

/**
 * Decisions a sync needs before it writes anything. Defaults keep the file as it is: Figma's
 * own changes stay, variables deleted in UISqueezy stay.
 */
export function PushReviewPanel({ review, onApply, onCancel, onPullFirst, canPull }: IPushReviewPanelProps) {
  const [overwrite, setOverwrite] = useState<Set<string>>(new Set())
  const [remove, setRemove] = useState<Set<string>>(new Set())
  const [allowUnlinked, setAllowUnlinked] = useState(false)

  const conflictIds = useMemo(() => review.conflicts.map(item => item.tokenId), [review])
  const deletionIds = useMemo(() => review.deletions.map(item => item.figmaVariableId), [review])
  const blocked = review.needsLinking && !allowUnlinked

  const summary = [
    review.conflicts.length ? `${overwrite.size} of ${plural(review.conflicts.length, 'conflict', 'conflicts')} overwritten` : '',
    review.deletions.length ? `${remove.size} of ${review.deletions.length} deleted` : '',
  ].filter(Boolean).join(' · ')

  const apply = () => onApply({
    overwriteTokenIds: [...overwrite],
    deleteVariableIds: [...remove],
    allowUnlinked,
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink)', letterSpacing: '-0.01em' }}>Review before syncing</div>
          <div style={{ marginTop: 3, fontSize: 11.5, lineHeight: 1.5, color: 'var(--mid)' }}>
            Nothing has been written yet. {plural(review.variableCount, 'variable', 'variables')} will be synced to this file; choose what happens to the ones below.
          </div>
        </div>

        {review.needsLinking && (
          <section style={sectionStyle}>
            <div style={{ ...headStyle, borderBottom: 'none', flexDirection: 'column', gap: 6 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink)' }}>Variables from an earlier sync</div>
              <div style={{ fontSize: 11, lineHeight: 1.5, color: 'var(--mid)' }}>
                This file has UISqueezy variables from an older plugin version that are not linked yet. Pull from Figma once to link them, then sync again. Syncing now creates a second set of variables.
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 2 }}>
                <button className="uq-btn uq-btn-outline" style={{ height: 28 }} onClick={onPullFirst} disabled={!canPull}>Pull from Figma first</button>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--ink)', cursor: 'pointer' }}>
                  <input type="checkbox" checked={allowUnlinked} onChange={() => setAllowUnlinked(value => !value)} />
                  Create a new set anyway
                </label>
              </div>
            </div>
          </section>
        )}

        {review.conflicts.length > 0 && (
          <section style={sectionStyle}>
            <div style={headStyle}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink)' }}>Changed in Figma since the last sync</div>
                <div style={{ marginTop: 2, fontSize: 10.5, lineHeight: 1.5, color: 'var(--mid)' }}>Unticked variables keep their Figma value. Tick to replace it with the UISqueezy value.</div>
              </div>
              <SelectAll total={conflictIds.length} selected={overwrite.size} label="Use UISqueezy for all" onChange={all => setOverwrite(all ? new Set(conflictIds) : new Set())} />
            </div>
            {review.conflicts.map(item => (
              <ConflictRow key={item.tokenId} item={item} checked={overwrite.has(item.tokenId)} onToggle={() => setOverwrite(prev => toggle(prev, item.tokenId))} />
            ))}
          </section>
        )}

        {review.deletions.length > 0 && (
          <section style={sectionStyle}>
            <div style={headStyle}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink)' }}>Deleted in UISqueezy</div>
                <div style={{ marginTop: 2, fontSize: 10.5, lineHeight: 1.5, color: 'var(--mid)' }}>These variables are still in this file. Tick the ones to delete from Figma; the rest stay and keep showing up here.</div>
              </div>
              <SelectAll total={deletionIds.length} selected={remove.size} label="Delete all" onChange={all => setRemove(all ? new Set(deletionIds) : new Set())} />
            </div>
            {review.deletions.map(item => (
              <DeletionRow key={item.figmaVariableId} item={item} checked={remove.has(item.figmaVariableId)} onToggle={() => setRemove(prev => toggle(prev, item.figmaVariableId))} />
            ))}
          </section>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px', borderTop: '1px solid var(--line)', flexShrink: 0 }}>
        <span style={{ flex: 1, minWidth: 0, fontSize: 10.5, color: 'var(--mid)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{summary}</span>
        <button className="uq-btn uq-btn-outline" onClick={onCancel}>Cancel</button>
        <button className="uq-btn uq-btn-primary" onClick={apply} disabled={blocked} title={blocked ? 'Pull from Figma first, or tick "Create a new set anyway".' : undefined}>
          {remove.size ? `Sync and delete ${remove.size}` : 'Sync to Figma'}
        </button>
      </div>
    </div>
  )
}
