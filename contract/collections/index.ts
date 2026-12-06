/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

/**
 * Collection snapshot sent as `figmaCollections` in the pull payload. Mirrors
 * FigmaCollectionPayload in uisqueezy-backend/src/integrations/figma/collections/
 * figma-collections.service.ts, which the generated pull payload imports from here.
 */

export type {
  FigmaCollectionTokenModule,
  IFigmaCollectionPayload,
  IFigmaCollectionVariablePayload,
} from './interfaces'
