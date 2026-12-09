import type { ColorViewMode, ICollectionNavItem } from '@/screens/variables/types'
import type { IFigmaVariableCollectionSummary } from '@/types'

interface IVariablesHeaderProps {
  activeCollection: ICollectionNavItem
  query: string
  onQueryChange: (query: string) => void
  colorViewMode: ColorViewMode
  onColorViewModeChange: (mode: ColorViewMode) => void
  isRefreshing?: boolean
  lastFetchedAt?: number
  error?: string
  onRefresh?: () => void
  figmaCollections?: IFigmaVariableCollectionSummary[]
  figmaCollectionFilter?: string | null
  onFigmaCollectionFilterChange?: (collectionId: string | null) => void
}

interface IViewModeButtonProps {
  active: boolean
  mode: ColorViewMode
  title: string
  onClick: () => void
}

function ViewModeButton({ active, mode, title, onClick }: IViewModeButtonProps) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      style={{
        width: 34,
        height: 24,
        border: 'none',
        borderRadius: 6,
        background: active ? 'var(--bg)' : 'transparent',
        color: active ? 'var(--accent)' : 'var(--mid)',
        boxShadow: active ? '0 1px 2px var(--shadow-soft)' : 'none',
        cursor: 'pointer',
        fontFamily: 'inherit',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {mode === 'list' ? (
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M5.5 4h7M5.5 8h7M5.5 12h7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M3.2 4h.1M3.2 8h.1M3.2 12h.1" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      ) : (
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M3 3h4v4H3zM9 3h4v4H9zM3 9h4v4H3zM9 9h4v4H9z"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </button>
  )
}

export function VariablesHeader({
  activeCollection,
  query,
  onQueryChange,
  colorViewMode,
  onColorViewModeChange,
  isRefreshing = false,
  lastFetchedAt,
  error,
  onRefresh,
  figmaCollections = [],
  figmaCollectionFilter = null,
  onFigmaCollectionFilterChange,
}: IVariablesHeaderProps) {
  const isColors = activeCollection.key === 'colors'
  const lastFetchedLabel = lastFetchedAt
    ? `Updated ${new Date(lastFetchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
    : 'Not loaded'

  return (
    <div
      style={{
        height: 48,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '7px 12px',
        borderBottom: '1px solid var(--line)',
        background: 'var(--bg)',
      }}
    >
      <span
        style={{
          fontSize: 11,
          color: 'var(--mid)',
          fontWeight: 700,
          minWidth: 72,
          maxWidth: 120,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {activeCollection.label}
      </span>

      <div style={{ flex: 1 }} />

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: 8,
          flexShrink: 1,
          minWidth: 0,
        }}
      >
        <span
          title={error || lastFetchedLabel}
          style={{
            maxWidth: 118,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            fontSize: 10,
            fontWeight: 600,
            color: error ? 'var(--accent)' : isRefreshing ? 'var(--accent)' : 'var(--soft)',
          }}
        >
          {error ? 'Load failed' : isRefreshing ? 'Refreshing...' : lastFetchedLabel}
        </span>

        <button
          type="button"
          title={`Refresh ${activeCollection.label}`}
          onClick={onRefresh}
          disabled={isRefreshing || !onRefresh}
          style={{
            width: 30,
            height: 30,
            border: '1px solid var(--line)',
            borderRadius: 8,
            background: 'var(--bg)',
            color: isRefreshing ? 'var(--accent)' : 'var(--mid)',
            cursor: isRefreshing || !onRefresh ? 'default' : 'pointer',
            opacity: isRefreshing || !onRefresh ? 0.65 : 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M13 8a5 5 0 1 1-1.45-3.53" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <path
              d="M13 3.5V6h-2.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {figmaCollections.length > 0 && onFigmaCollectionFilterChange && (
          <select
            aria-label="Figma collection"
            title="Filter by Figma collection"
            value={figmaCollectionFilter ?? ''}
            onChange={(event) => onFigmaCollectionFilterChange(event.target.value || null)}
            style={{
              height: 30,
              maxWidth: 150,
              border: '1px solid var(--line)',
              borderRadius: 8,
              background: 'var(--bg)',
              color: figmaCollectionFilter ? 'var(--accent)' : 'var(--mid)',
              fontSize: 11,
              fontWeight: 600,
              fontFamily: 'inherit',
              padding: '0 6px',
              flexShrink: 1,
              minWidth: 0,
              cursor: 'pointer',
            }}
          >
            <option value="">All collections</option>
            {figmaCollections.map((collection) => (
              <option key={collection.id} value={collection.id}>
                {collection.name}
              </option>
            ))}
          </select>
        )}

        {isColors && (
          <div
            style={{
              height: 28,
              background: 'var(--paper-3)',
              borderRadius: 8,
              padding: 2,
              display: 'flex',
              gap: 2,
              flexShrink: 0,
            }}
          >
            <ViewModeButton
              active={colorViewMode === 'list'}
              mode="list"
              title="List view"
              onClick={() => onColorViewModeChange('list')}
            />
            <ViewModeButton
              active={colorViewMode === 'grid'}
              mode="grid"
              title="Grid view"
              onClick={() => onColorViewModeChange('grid')}
            />
          </div>
        )}

        <label
          style={{
            width: 'clamp(180px, 32vw, 320px)',
            height: 30,
            border: '1px solid var(--line)',
            borderRadius: 8,
            background: 'var(--bg)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '0 10px',
            color: 'var(--line-2)',
            minWidth: 0,
          }}
        >
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
            <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.6" />
            <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <input
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder={`Search ${activeCollection.label.toLowerCase()}...`}
            style={{
              width: '100%',
              minWidth: 0,
              border: 'none',
              outline: 'none',
              background: 'transparent',
              color: 'var(--ink-2)',
              fontSize: 12,
              fontFamily: 'inherit',
            }}
          />
        </label>
      </div>
    </div>
  )
}
