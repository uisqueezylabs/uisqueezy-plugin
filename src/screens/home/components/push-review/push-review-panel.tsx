/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useI18n } from '@/i18n'
import { ConflictRow } from '@/screens/home/components/push-review/conflict-row'
import { DeletionRow } from '@/screens/home/components/push-review/deletion-row'
import { headStyle, sectionStyle } from '@/screens/home/components/push-review/review-styles'
import { SelectAllButton } from '@/screens/home/components/push-review/select-all-button'
import { usePushReview } from '@/screens/home/hooks'
import type { IPushDecisions, IPushReview } from '@/shared'
import { Button, Checkbox } from '@/ui'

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
  const { t, tn } = useI18n()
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
            {t('review.title')}
          </div>
          <div style={{ marginTop: 3, fontSize: 11.5, lineHeight: 1.5, color: 'var(--mid)' }}>
            {tn('review.intro', review.variableCount)}
          </div>
        </div>

        {review.needsLinking && (
          <section style={sectionStyle}>
            <div style={{ ...headStyle, borderBottom: 'none', flexDirection: 'column', gap: 6 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink)' }}>{t('review.linkingTitle')}</div>
              <div style={{ fontSize: 11, lineHeight: 1.5, color: 'var(--mid)' }}>
                {t('review.linkingText')}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 2 }}>
                <Button size="lg" variant="outline" style={{ height: 28 }} onClick={onPullFirst} disabled={!canPull}>
                  {t('review.pullFirst')}
                </Button>
                <label
                  htmlFor="push-review-allow-unlinked"
                  className="flex cursor-pointer items-center gap-1.5 text-[11px] text-foreground"
                >
                  <Checkbox
                    id="push-review-allow-unlinked"
                    checked={choices.allowUnlinked}
                    onCheckedChange={choices.toggleAllowUnlinked}
                  />
                  {t('review.createAnyway')}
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
                  {t('review.conflictsTitle')}
                </div>
                <div style={{ marginTop: 2, fontSize: 10.5, lineHeight: 1.5, color: 'var(--mid)' }}>
                  {t('review.conflictsText')}
                </div>
              </div>
              <SelectAllButton
                total={review.conflicts.length}
                selected={choices.overwrite.size}
                label={t('review.useAll')}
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
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink)' }}>{t('review.deletionsTitle')}</div>
                <div style={{ marginTop: 2, fontSize: 10.5, lineHeight: 1.5, color: 'var(--mid)' }}>
                  {t('review.deletionsText')}
                </div>
              </div>
              <SelectAllButton
                total={review.deletions.length}
                selected={choices.remove.size}
                label={t('review.deleteAll')}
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
        <Button size="lg" variant="outline" onClick={onCancel}>
          {t('common.cancel')}
        </Button>
        <Button
          size="lg"
          onClick={choices.apply}
          disabled={choices.blocked}
          title={choices.blocked ? t('review.blocked') : undefined}
        >
          {choices.remove.size ? t('review.syncAndDelete', { count: choices.remove.size }) : t('home.actions.sync')}
        </Button>
      </div>
    </div>
  )
}
