// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import { useState } from 'react'
import type {
  ICollectionDetailSuccessMessage,
  ICollectionsErrorMessage,
  ICollectionsSuccessMessage,
  IConfig,
  IFigmaVariableCollectionDetail,
  IFigmaVariableCollectionSummary,
} from '@/app/types'
import { useLatest } from '@/app/hooks/useLatest'
import { pickSelectedCollection } from '@/app/utils/figma-collections'
import { postToPlugin } from '@/app/utils/plugin-bridge'

/**
 * Figma variable collections of the active project and the selected collection's detail.
 * The selected id is also kept in a ref and written before state, because a detail reply can arrive before React re-renders.
 */
export function useFigmaCollections(config: IConfig) {
  const [collections, setCollections] = useState<IFigmaVariableCollectionSummary[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [detail, setDetail] = useState<IFigmaVariableCollectionDetail | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const selectedIdRef = useLatest(selectedId)

  const reset = () => {
    selectedIdRef.current = null
    setCollections([])
    setSelectedId(null)
    setDetail(null)
    setIsLoading(false)
    setError(null)
  }

  const request = (projectId = config.projectId) => {
    if (!config.session || !projectId) {
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError(null)
    postToPlugin({ type: 'fetch-collections', projectId })
  }

  const requestDetail = (collectionId: string, projectId = config.projectId) => {
    if (!config.session || !projectId || !collectionId) return

    setIsLoading(true)
    setError(null)
    postToPlugin({ type: 'fetch-collection-detail', projectId, collectionId })
  }

  const select = (collectionId: string) => {
    selectedIdRef.current = collectionId
    setSelectedId(collectionId)
    setDetail(null)
    requestDetail(collectionId)
  }

  const applyCollections = (msg: ICollectionsSuccessMessage) => {
    const nextId = pickSelectedCollection(msg.collections, selectedIdRef.current)?.id || null

    selectedIdRef.current = nextId
    setCollections(msg.collections)
    setSelectedId(nextId)
    setIsLoading(Boolean(nextId))
    setError(null)

    if (nextId) {
      postToPlugin({ type: 'fetch-collection-detail', projectId: msg.projectId, collectionId: nextId })
    } else {
      setDetail(null)
    }
  }

  const applyDetail = (msg: ICollectionDetailSuccessMessage) => {
    if (msg.collectionId !== selectedIdRef.current) return

    setDetail(msg.collection)
    setIsLoading(false)
    setError(null)
  }

  const applyError = (msg: ICollectionsErrorMessage) => {
    if (msg.collectionId && msg.collectionId !== selectedIdRef.current) return

    setIsLoading(false)
    setError(msg.message)
  }

  return {
    collections,
    selectedId,
    detail,
    isLoading,
    error,
    request,
    select,
    reset,
    applyCollections,
    applyDetail,
    applyError,
  }
}
