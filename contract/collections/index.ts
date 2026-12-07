/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/**
 * Collection snapshot sent as `figmaCollections` in the pull payload. Kept by hand in step with the
 * backend's `FigmaCollectionPayload`; the generated pull payload imports it from here.
 */

export type {
  FigmaCollectionTokenModule,
  IFigmaCollectionPayload,
  IFigmaCollectionVariablePayload,
} from './interfaces'
