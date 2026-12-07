/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IFigmaVariableCollectionDetail, IFigmaVariableCollectionSummary } from '../../collections'

export interface ICollectionsSuccessMessage {
  type: 'collections-success'
  projectId: string
  collections: IFigmaVariableCollectionSummary[]
}

export interface ICollectionDetailSuccessMessage {
  type: 'collection-detail-success'
  projectId: string
  collectionId: string
  collection: IFigmaVariableCollectionDetail
}

export interface ICollectionsErrorMessage {
  type: 'collections-error'
  projectId: string
  collectionId?: string
  message: string
}

export interface IFetchCollectionsMessage {
  type: 'fetch-collections'
  projectId: string
}

export interface IFetchCollectionDetailMessage {
  type: 'fetch-collection-detail'
  projectId: string
  collectionId: string
}
