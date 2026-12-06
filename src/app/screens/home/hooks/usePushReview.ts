// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import { useMemo, useState } from 'react'
import type { IPushDecisions, IPushReview } from '@/app/plugin/push/review'
import { reviewSummaryText, toggleId } from '@/app/screens/home/utils/push-review'

/** Choices in the sync review. Defaults keep the file as it is: nothing is overwritten or deleted. */
export function usePushReview(review: IPushReview, onApply: (decisions: IPushDecisions) => void) {
  const [overwrite, setOverwrite] = useState<Set<string>>(() => new Set())
  const [remove, setRemove] = useState<Set<string>>(() => new Set())
  const [allowUnlinked, setAllowUnlinked] = useState(false)

  const conflictIds = useMemo(() => review.conflicts.map(item => item.tokenId), [review])
  const deletionIds = useMemo(() => review.deletions.map(item => item.figmaVariableId), [review])

  return {
    overwrite,
    remove,
    allowUnlinked,
    blocked: review.needsLinking && !allowUnlinked,
    summary: reviewSummaryText(review, overwrite.size, remove.size),
    toggleOverwrite: (tokenId: string) => setOverwrite(prev => toggleId(prev, tokenId)),
    toggleRemove: (variableId: string) => setRemove(prev => toggleId(prev, variableId)),
    setAllOverwrite: (all: boolean) => setOverwrite(all ? new Set(conflictIds) : new Set()),
    setAllRemove: (all: boolean) => setRemove(all ? new Set(deletionIds) : new Set()),
    toggleAllowUnlinked: () => setAllowUnlinked(value => !value),
    apply: () => onApply({ overwriteTokenIds: [...overwrite], deleteVariableIds: [...remove], allowUnlinked }),
  }
}
