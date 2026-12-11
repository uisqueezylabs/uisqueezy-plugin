import { LayoutGrid, List, RefreshCw } from 'lucide-react'
import type { ColorViewMode, ICollectionNavItem } from '@/screens/variables/types'
import type { IFigmaVariableCollectionSummary } from '@/types'
import { Button, SearchInput, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/ui'
import { cn } from '@/utils/cn'

const ALL_COLLECTIONS = '__all__'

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
      {mode === 'list' ? <List size={14} aria-hidden="true" /> : <LayoutGrid size={14} aria-hidden="true" />}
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

        <Button
          variant="outline"
          size="icon"
          title={`Refresh ${activeCollection.label}`}
          aria-label={`Refresh ${activeCollection.label}`}
          onClick={onRefresh}
          disabled={isRefreshing || !onRefresh}
          className={cn('size-7.5 text-muted-foreground', isRefreshing && 'text-foreground')}
        >
          <RefreshCw className={isRefreshing ? 'uq-spin' : undefined} aria-hidden="true" />
        </Button>

        {figmaCollections.length > 0 && onFigmaCollectionFilterChange && (
          <Select
            value={figmaCollectionFilter ?? ALL_COLLECTIONS}
            onValueChange={(value) => onFigmaCollectionFilterChange(value === ALL_COLLECTIONS ? null : value)}
          >
            <SelectTrigger
              aria-label="Figma collection"
              title="Filter by Figma collection"
              className={cn('h-7.5 max-w-37.5 min-w-0 shrink', !figmaCollectionFilter && 'text-muted-foreground')}
            >
              <SelectValue>
                {figmaCollections.find((collection) => collection.id === figmaCollectionFilter)?.name ??
                  'All collections'}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_COLLECTIONS}>All collections</SelectItem>
              {figmaCollections.map((collection) => (
                <SelectItem key={collection.id} value={collection.id}>
                  {collection.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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

        <SearchInput
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder={`Search ${activeCollection.label.toLowerCase()}...`}
          style={{ width: 'clamp(180px, 32vw, 320px)' }}
        />
      </div>
    </div>
  )
}
