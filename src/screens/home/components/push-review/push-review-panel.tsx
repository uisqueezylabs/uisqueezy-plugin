// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import type { IPushDecisions, IPushReview } from '@plugin/push/review'
import { ConflictRow } from '@/screens/home/components/push-review/conflict-row'
import { DeletionRow } from '@/screens/home/components/push-review/deletion-row'
import { headStyle, sectionStyle } from '@/screens/home/components/push-review/review-styles'
import { SelectAllButton } from '@/screens/home/components/push-review/select-all-button'
import { usePushReview } from '@/screens/home/hooks'
import { plural } from '@/utils'

interface IPushReviewPanelProps {
  review: IPushReview
  onApply: (decisions: IPushDecisions) => void
  onCancel: () => void
  onPullFirst: () => void
  canPull: boolean
}

/**
 * Decisions a sync needs before it writes anything. Defaults keep the file as it is: Figma's
 * own changes stay, variables deleted in UISqueezy stay.
 */
export function PushReviewPanel({ review, onApply, onCancel, onPullFirst, canPull }: IPushReviewPanelProps) {
  const choices = usePushReview(review, onApply)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <div
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          padding: 16,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink)', letterSpacing: '-0.01em' }}>
            Review before syncing
          </div>
          <div style={{ marginTop: 3, fontSize: 11.5, lineHeight: 1.5, color: 'var(--mid)' }}>
            Nothing has been written yet. {plural(review.variableCount, 'variable', 'variables')} will be synced to this
            file; choose what happens to the ones below.
          </div>
        </div>

        {review.needsLinking && (
          <section style={sectionStyle}>
            <div style={{ ...headStyle, borderBottom: 'none', flexDirection: 'column', gap: 6 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink)' }}>Variables from an earlier sync</div>
              <div style={{ fontSize: 11, lineHeight: 1.5, color: 'var(--mid)' }}>
                This file has UISqueezy variables from an older plugin version that are not linked yet. Pull from Figma
                once to link them, then sync again. Syncing now creates a second set of variables.
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 2 }}>
                <button
                  type="button"
                  className="uq-btn uq-btn-outline"
                  style={{ height: 28 }}
                  onClick={onPullFirst}
                  disabled={!canPull}
                >
                  Pull from Figma first
                </button>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 11,
                    color: 'var(--ink)',
                    cursor: 'pointer',
                  }}
                >
                  <input type="checkbox" checked={choices.allowUnlinked} onChange={choices.toggleAllowUnlinked} />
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
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink)' }}>
                  Changed in Figma since the last sync
                </div>
                <div style={{ marginTop: 2, fontSize: 10.5, lineHeight: 1.5, color: 'var(--mid)' }}>
                  Unticked variables keep their Figma value. Tick to replace it with the UISqueezy value.
                </div>
              </div>
              <SelectAllButton
                total={review.conflicts.length}
                selected={choices.overwrite.size}
                label="Use UISqueezy for all"
                onChange={choices.setAllOverwrite}
              />
            </div>
            {review.conflicts.map((item) => (
              <ConflictRow
                key={item.tokenId}
                item={item}
                checked={choices.overwrite.has(item.tokenId)}
                onToggle={() => choices.toggleOverwrite(item.tokenId)}
              />
            ))}
          </section>
        )}

        {review.deletions.length > 0 && (
          <section style={sectionStyle}>
            <div style={headStyle}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink)' }}>Deleted in UISqueezy</div>
                <div style={{ marginTop: 2, fontSize: 10.5, lineHeight: 1.5, color: 'var(--mid)' }}>
                  These variables are still in this file. Tick the ones to delete from Figma; the rest stay and keep
                  showing up here.
                </div>
              </div>
              <SelectAllButton
                total={review.deletions.length}
                selected={choices.remove.size}
                label="Delete all"
                onChange={choices.setAllRemove}
              />
            </div>
            {review.deletions.map((item) => (
              <DeletionRow
                key={item.figmaVariableId}
                item={item}
                checked={choices.remove.has(item.figmaVariableId)}
                onToggle={() => choices.toggleRemove(item.figmaVariableId)}
              />
            ))}
          </section>
        )}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '10px 16px',
          borderTop: '1px solid var(--line)',
          flexShrink: 0,
        }}
      >
        <span
          style={{
            flex: 1,
            minWidth: 0,
            fontSize: 10.5,
            color: 'var(--mid)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {choices.summary}
        </span>
        <button type="button" className="uq-btn uq-btn-outline" onClick={onCancel}>
          Cancel
        </button>
        <button
          type="button"
          className="uq-btn uq-btn-primary"
          onClick={choices.apply}
          disabled={choices.blocked}
          title={choices.blocked ? 'Pull from Figma first, or tick "Create a new set anyway".' : undefined}
        >
          {choices.remove.size ? `Sync and delete ${choices.remove.size}` : 'Sync to Figma'}
        </button>
      </div>
    </div>
  )
}
