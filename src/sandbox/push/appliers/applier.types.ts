/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import type { IPushCollection } from '@contract'

export interface IResolvedCollection {
  manifest: IPushCollection
  collection: VariableCollection
  /** Manifest mode key → Figma mode id; a key is missing when Figma refused to add the mode. */
  modeIds: Map<string, string>
}

export type DesiredValue =
  | { modeId: string; kind: 'literal'; value: VariableValue }
  | { modeId: string; kind: 'alias'; target: Variable; resolved: VariableValue | null }
