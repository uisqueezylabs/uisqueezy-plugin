// -----------------------------------------------------------------
// Copyright © 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import React from 'react'
import type { IFigmaVariableCollectionDetail, IFigmaVariableCollectionSummary } from '@/app/types'
import { useCollectionsScreen } from '@/app/screens/collections/hooks/useCollectionsScreen'
import { CollectionsContent } from '@/app/screens/collections/components/collections-content'
import { CollectionsEmptyState } from '@/app/screens/collections/components/collections-empty-state'
import { CollectionsSidebar } from '@/app/screens/collections/components/collections-sidebar'
import { CollectionsToolbar } from '@/app/screens/collections/components/collections-toolbar'

interface ICollectionsScreenProps {
  collections: IFigmaVariableCollectionSummary[]
  selectedCollectionId: string | null
  detail: IFigmaVariableCollectionDetail | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  onSignIn?: () => void
  onRefresh: () => void
  onSelectCollection: (collectionId: string) => void
}

export function CollectionsScreen({
  collections,
  selectedCollectionId,
  detail,
  isAuthenticated,
  isLoading,
  error,
  onSignIn,
  onRefresh,
  onSelectCollection,
}: ICollectionsScreenProps) {
  const screen = useCollectionsScreen({ detail, onSelectCollection })

  if (!isAuthenticated) {
    return (
      <CollectionsEmptyState
        title="Sign in to view collections"
        description="Figma collections are available for connected UISqueezy accounts."
        actionLabel="Sign In"
        onAction={onSignIn}
      />
    )
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(190px, 24%) minmax(0, 1fr)', height: '100%', minHeight: 0, background: 'var(--bg)', overflow: 'hidden' }}>
      <CollectionsSidebar
        collections={collections}
        selectedCollectionId={selectedCollectionId}
        hasDetail={!!detail}
        isLoading={isLoading}
        modules={screen.modules}
        moduleCounts={screen.moduleCounts}
        selectedModule={screen.selectedModule}
        onSelectCollection={screen.selectCollection}
        onSelectModule={screen.setSelectedModule}
      />

      <section style={{ display: 'flex', flexDirection: 'column', minWidth: 0, minHeight: 0 }}>
        <CollectionsToolbar
          title={detail?.name || 'Collections'}
          query={screen.query}
          isLoading={isLoading}
          onQueryChange={screen.setQuery}
          onRefresh={onRefresh}
        />
        <CollectionsContent
          hasCollections={collections.length > 0}
          hasDetail={!!detail}
          isLoading={isLoading}
          error={error}
          tokens={screen.filteredTokens}
        />
      </section>
    </div>
  )
}
