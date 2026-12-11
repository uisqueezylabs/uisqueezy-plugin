/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useI18n } from '@/i18n'
import { useMemo, useState } from 'react'
import { reviewSummaryText, toggleId } from '@/screens/home/utils'
import type { IPushDecisions, IPushReview } from '@/shared'

/** Choices in the sync review. Defaults keep the file as it is: nothing is overwritten or deleted. */
export function usePushReview(review: IPushReview, onApply: (decisions: IPushDecisions) => void) {
  const [overwrite, setOverwrite] = useState<Set<string>>(() => new Set())
  const [remove, setRemove] = useState<Set<string>>(() => new Set())
  const [allowUnlinked, setAllowUnlinked] = useState(false)
  const i18n = useI18n()

  const conflictIds = useMemo(() => review.conflicts.map((item) => item.tokenId), [review])
  const deletionIds = useMemo(() => review.deletions.map((item) => item.figmaVariableId), [review])

  return {
    overwrite,
    remove,
    allowUnlinked,
    blocked: review.needsLinking && !allowUnlinked,
    summary: reviewSummaryText(review, overwrite.size, remove.size, i18n),
    toggleOverwrite: (tokenId: string) => setOverwrite((prev) => toggleId(prev, tokenId)),
    toggleRemove: (variableId: string) => setRemove((prev) => toggleId(prev, variableId)),
    setAllOverwrite: (all: boolean) => setOverwrite(all ? new Set(conflictIds) : new Set()),
    setAllRemove: (all: boolean) => setRemove(all ? new Set(deletionIds) : new Set()),
    toggleAllowUnlinked: () => setAllowUnlinked((value) => !value),
    apply: () => onApply({ overwriteTokenIds: [...overwrite], deleteVariableIds: [...remove], allowUnlinked }),
  }
}
