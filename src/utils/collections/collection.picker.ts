/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IFigmaVariableCollectionSummary } from '@/types'

/** Selection helpers for Figma variable collection lists. */
export class CollectionPicker {
  /** Keeps the previously selected collection when it still exists, otherwise picks the first one. */
  static pickSelected(
    collections: IFigmaVariableCollectionSummary[],
    previousId: string | null,
  ): IFigmaVariableCollectionSummary | undefined {
    return collections.find((collection) => collection.id === previousId) || collections[0]
  }
}
