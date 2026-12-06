// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import type { IFigmaVariableCollectionSummary } from '@/app/types'

/** Keeps the previously selected collection when it still exists, otherwise picks the first one. */
export function pickSelectedCollection(
  collections: IFigmaVariableCollectionSummary[],
  previousId: string | null,
): IFigmaVariableCollectionSummary | undefined {
  return collections.find(collection => collection.id === previousId) || collections[0]
}
