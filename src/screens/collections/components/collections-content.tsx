/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { CollectionsEmptyState } from '@/screens/collections/components/collections-empty-state'
import { TokenRow, TokenTableHeader, TokenTableSkeleton } from '@/screens/collections/components/token-table'
import type { IFigmaCollectionToken } from '@/types'

interface ICollectionsContentProps {
  hasCollections: boolean
  hasDetail: boolean
  isLoading: boolean
  error: string | null
  tokens: IFigmaCollectionToken[]
}

export function CollectionsContent({ hasCollections, hasDetail, isLoading, error, tokens }: ICollectionsContentProps) {
  return (
    <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
      {error && <div style={{ padding: 14, color: 'var(--accent)', fontSize: 11, fontWeight: 700 }}>{error}</div>}
      {isLoading && (
        <div>
          <TokenTableHeader />
          <TokenTableSkeleton />
        </div>
      )}
      {!isLoading && !error && !hasCollections && (
        <CollectionsEmptyState
          title="No Figma collections yet"
          description="Pull from Figma to view collections in this project."
        />
      )}
      {!isLoading && hasCollections && !hasDetail && (
        <CollectionsEmptyState
          title="Select a collection"
          description="Choose a Figma collection to view its token snapshot."
        />
      )}
      {!isLoading && hasDetail && (
        <div>
          <TokenTableHeader />
          {tokens.map((token) => (
            <TokenRow key={token.id} token={token} />
          ))}
          {!tokens.length && (
            <CollectionsEmptyState title="No matching tokens" description="Try another module or search term." />
          )}
        </div>
      )}
    </div>
  )
}
