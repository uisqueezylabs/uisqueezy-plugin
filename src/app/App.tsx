import React, { useState, useEffect, useRef } from 'react'
import type {
  FigmaVariableCollectionDetail,
  FigmaVariableCollectionSummary,
  PartialTokenResponse,
  ProjectConfig,
  SyncMessage,
  TokenModule,
  TokenResponse,
  UIMessage,
} from './types'
import type { Screen, StatusType, Config } from './types/index'

import { Logo, HomeIcon, VariablesIcon, CollectionsIcon, SettingsIcon } from './components/Icons'
import { NavItem } from './components/NavItem'
import { HomeScreen } from './screens/HomeScreen'
import { VariablesScreen } from './screens/VariablesScreen'
import { CollectionsScreen } from './screens/CollectionsScreen'
import { SettingsScreen } from './screens/SettingsScreen'
import { formatSyncTime } from './utils/date'
import { PluginResizeHandle } from './components/PluginResizeHandle'
import { HomeFooter } from './components/HomeFooter'
import { gateAction } from './plugin/permissions'
import type { PullReportSummary } from './plugin/pull-report'
import type { PushSummary } from './plugin/push/push'
import type { PushDecisions, PushReview } from './plugin/push/review'

const TOKEN_MODULES: TokenModule[] = [
  'colors',
  'typography',
  'radii',
  'spacing',
  'shadow',
  'size',
  'breakpoint',
  'zIndices',
]

const MODULE_CACHE_TTL_MS = 2 * 60 * 1000

export type ModuleCacheStatus = 'idle' | 'loading' | 'success' | 'error'

export interface ModuleCacheEntry {
  status: ModuleCacheStatus
  fetchedAt?: number
  error?: string
}

type ModuleCache = Partial<Record<TokenModule, ModuleCacheEntry>>

function emptyTokenResponse(projectName = ''): TokenResponse {
  return {
    projectName,
    palette: [],
    successColor: [],
    warnColor: [],
    infoColor: [],
    errorColor: [],
    typography: null,
    radii: [],
    spacing: [],
    shadow: [],
    size: [],
    breakpoint: [],
    zIndices: [],
  }
}

function mergeTokens(base: TokenResponse | null, partial: PartialTokenResponse): TokenResponse {
  return {
    ...(base || emptyTokenResponse(partial.projectName || '')),
    ...partial,
    projectName: partial.projectName || base?.projectName,
  }
}

function isFresh(entry: ModuleCacheEntry | undefined): boolean {
  if (!entry?.fetchedAt || entry.status !== 'success') return false
  return Date.now() - entry.fetchedAt < MODULE_CACHE_TTL_MS
}

function upsertProject(projects: ProjectConfig[], project: ProjectConfig): ProjectConfig[] {
  return [
    ...projects.filter(item => item.projectId !== project.projectId),
    project,
  ]
}

function filterAccessibleProjects(projects: Config['availableProjects']): Config['availableProjects'] {
  return projects.filter(project => project.deleted !== true && project.isActive !== false)
}

function toSavedProjects(projects: Config['availableProjects']): ProjectConfig[] {
  return projects.map(project => ({ projectId: project.id, projectName: project.name }))
}

function activeProjectFromConfig(config: Config): ProjectConfig {
  return {
    projectId: config.projectId,
    projectName: config.projectName,
  }
}

export default function App() {
  const [screen, setScreen]           = useState<Screen>('home')
  const [status, setStatus]           = useState<StatusType>('idle')
  /** Report of the last pull; stays on Overview until dismissed or the next sync/pull. */
  const [pullReport, setPullReport]   = useState<PullReportSummary | null>(null)
  /** Outcome of the last sync to Figma; stays on Overview until the next sync/pull. */
  const [pushSummary, setPushSummary] = useState<PushSummary | null>(null)
  /** A sync waiting for the user's decisions (conflicts, deletions, linking). */
  const [pushReview, setPushReview]   = useState<PushReview | null>(null)
  const [tokens, setTokens]           = useState<TokenResponse | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [lastSynced, setLastSynced]   = useState<string | null>(null)
  const [copiedValue, setCopiedValue] = useState<string | null>(null)
  const [moduleCache, setModuleCache] = useState<ModuleCache>({})
  const [figmaCollections, setFigmaCollections] = useState<FigmaVariableCollectionSummary[]>([])
  const [selectedFigmaCollectionId, setSelectedFigmaCollectionId] = useState<string | null>(null)
  const [figmaCollectionDetail, setFigmaCollectionDetail] = useState<FigmaVariableCollectionDetail | null>(null)
  const [collectionsLoading, setCollectionsLoading] = useState(false)
  const [collectionsError, setCollectionsError] = useState<string | null>(null)
  const [authMessage, setAuthMessage] = useState<string | null>(null)
  /** Shown once on the sign in card (e.g. the stored project API key was removed). */
  const [signInNotice, setSignInNotice] = useState<string | null>(null)
  const [config, setConfig]           = useState<Config>({
    projectId: '', projectName: '', activeProjectId: '', projects: [], session: null, availableProjects: [], capabilities: null,
  })
  const activeProjectIdRef = useRef(config.projectId)
  activeProjectIdRef.current = config.projectId
  const selectedFigmaCollectionIdRef = useRef(selectedFigmaCollectionId)
  selectedFigmaCollectionIdRef.current = selectedFigmaCollectionId

  const clearCollectionsState = () => {
    selectedFigmaCollectionIdRef.current = null
    setFigmaCollections([])
    setSelectedFigmaCollectionId(null)
    setFigmaCollectionDetail(null)
    setCollectionsLoading(false)
    setCollectionsError(null)
  }

  const requestCollections = (projectId = config.projectId) => {
    if (!config.session || !projectId) {
      setCollectionsLoading(false)
      return
    }

    setCollectionsLoading(true)
    setCollectionsError(null)
    parent.postMessage({
      pluginMessage: {
        type: 'fetch-collections',
        projectId,
      },
    }, '*')
  }

  const requestCollectionDetail = (collectionId: string, projectId = config.projectId) => {
    if (!config.session || !projectId || !collectionId) return

    setCollectionsLoading(true)
    setCollectionsError(null)
    parent.postMessage({
      pluginMessage: {
        type: 'fetch-collection-detail',
        projectId,
        collectionId,
      },
    }, '*')
  }

  const tokenCount = tokens ? (() => {
    const colorGroupsCount = tokens.colorGroups
      ? Object.values(tokens.colorGroups).reduce((acc, arr) => acc + arr.length, 0)
      : 0
    const typoCount = tokens.typography
      ? (tokens.typography.base?.length || 0) +
        (tokens.typography.fontSizeHeading?.length || 0) +
        (tokens.typography.fontSizeBody?.length || 0) +
        (tokens.typography.letterSpacing?.length || 0) +
        (tokens.typography.lineHeight?.length || 0) +
        (tokens.typography.fontWeight?.length || 0) +
        (tokens.typography.fontFamilyList?.length || 0) +
        (tokens.typography.paragraphSpacing?.length || 0) +
        (tokens.typography.customTokens?.length || 0)
      : 0
    return (
      tokens.palette.length + tokens.successColor.length +
      tokens.warnColor.length + tokens.infoColor.length + tokens.errorColor.length +
      colorGroupsCount +
      (tokens.radii?.length || 0) + (tokens.spacing?.length || 0) +
      (tokens.shadow?.length || 0) + (tokens.size?.length || 0) +
      (tokens.breakpoint?.length || 0) + (tokens.zIndices?.length || 0) +
      typoCount
    )
  })() : 0

  useEffect(() => {
    const handler = (event: MessageEvent) => {
      const msg = event.data.pluginMessage as UIMessage
      if (!msg) return

      if (msg.type === 'init') {
        if (msg.notice) setSignInNotice(msg.notice)
        const availableProjects = filterAccessibleProjects(msg.availableProjects || [])
        const savedProjects = msg.projects?.filter(project =>
          availableProjects.some(item => item.id === project.projectId)
        )
        const activeProject = availableProjects.find(project =>
          project.id === (msg.activeProjectId || msg.projectId)
        ) || availableProjects[0]
        setConfig(prev => ({
          ...prev,
          projectId:   activeProject?.id || msg.projectId || prev.projectId,
          projectName: activeProject?.name || msg.projectName || '',
          activeProjectId: activeProject?.id || msg.activeProjectId || msg.projectId || '',
          projects: savedProjects?.length ? savedProjects : toSavedProjects(availableProjects),
          session: msg.session === undefined ? prev.session : msg.session,
          availableProjects,
          capabilities: msg.capabilities === undefined ? prev.capabilities : msg.capabilities,
          organizations: msg.organizations ?? prev.organizations,
          organizationId: msg.organizationId ?? prev.organizationId,
        }))
        return
      }
      if (msg.type === 'auth-progress') {
        setAuthMessage(msg.message)
        setStatus('idle')
        return
      }
      if (msg.type === 'push-review') {
        setPushReview(msg.review)
        setStatus('reviewing')
        setScreen('home')
        return
      }
      if (msg.type === 'session-ended') {
        setPushReview(null)
        setPullReport(null)
        setPushSummary(null)
        // Tokens are gone on the plugin side: back to the sign in cards, with the reason.
        setConfig(prev => ({ ...prev, session: null, availableProjects: [], capabilities: null }))
        setTokens(null)
        setModuleCache({})
        clearCollectionsState()
        setAuthMessage(null)
        setStatus('error')
        setErrorMessage(msg.message)
        return
      }
      if (msg.type === 'auth-expired') {
        setAuthMessage(msg.message)
        setStatus('error')
        setErrorMessage(msg.message)
        return
      }
      if (msg.type === 'auth-success' || msg.type === 'projects-success') {
        if (msg.type === 'auth-success') setSignInNotice(null)
        const projects = filterAccessibleProjects(msg.projects)
        const activeProject = projects.find(project => project.id === msg.activeProjectId) || projects[0]
        setAuthMessage(null)
        setErrorMessage(null)
        setConfig(prev => ({
          ...prev,
          session: msg.type === 'auth-success' ? msg.session : prev.session,
          projectId: activeProject?.id || '',
          activeProjectId: activeProject?.id || '',
          projectName: activeProject?.name || '',
          projects: toSavedProjects(projects),
          availableProjects: projects,
          capabilities: msg.capabilities || null,
          organizations: msg.organizations ?? prev.organizations,
          organizationId: msg.organizationId ?? prev.organizationId,
        }))
        clearCollectionsState()
        return
      }
      if (msg.type === 'capabilities-success') {
        setConfig(prev => ({ ...prev, capabilities: msg.capabilities }))
        return
      }
      if (msg.type === 'pull-success') {
        setPullReport(msg.report ?? null)
        setStatus('pull-success')
        setTimeout(() => setStatus('idle'), 3000)
        return
      }
      if (msg.type === 'module-success') {
        if (msg.projectId !== activeProjectIdRef.current) return
        setTokens(prev => mergeTokens(prev, msg.tokens))
        setModuleCache(prev => ({
          ...prev,
          [msg.module]: {
            status: 'success',
            fetchedAt: Date.now(),
          },
        }))
        if (msg.tokens.projectName) {
          setConfig(prev => {
            const project = {
              projectId: prev.projectId,
              projectName: msg.tokens.projectName || prev.projectName,
            }

            return {
              ...prev,
              projectName: project.projectName,
              projects: upsertProject(prev.projects, project),
            }
          })
        }
        return
      }
      if (msg.type === 'module-error') {
        if (msg.projectId !== activeProjectIdRef.current) return
        setModuleCache(prev => ({
          ...prev,
          [msg.module]: {
            ...prev[msg.module],
            status: 'error',
            error: msg.message,
          },
        }))
        return
      }
      if (msg.type === 'collections-success') {
        if (msg.projectId !== activeProjectIdRef.current) return

        const selected =
          msg.collections.find(collection => collection.id === selectedFigmaCollectionIdRef.current)
          || msg.collections[0]

        const selectedId = selected?.id || null

        selectedFigmaCollectionIdRef.current = selectedId
        setFigmaCollections(msg.collections)
        setSelectedFigmaCollectionId(selectedId)
        setCollectionsLoading(Boolean(selected?.id))
        setCollectionsError(null)

        if (selectedId) {
          parent.postMessage({
            pluginMessage: {
              type: 'fetch-collection-detail',
              projectId: msg.projectId,
              collectionId: selectedId,
            },
          }, '*')
        } else {
          setFigmaCollectionDetail(null)
        }
        return
      }
      if (msg.type === 'collection-detail-success') {
        if (msg.projectId !== activeProjectIdRef.current) return
        if (msg.collectionId !== selectedFigmaCollectionIdRef.current) return

        setFigmaCollectionDetail(msg.collection)
        setCollectionsLoading(false)
        setCollectionsError(null)
        return
      }
      if (msg.type === 'collections-error') {
        if (msg.projectId !== activeProjectIdRef.current) return
        if (msg.collectionId && msg.collectionId !== selectedFigmaCollectionIdRef.current) return

        setCollectionsLoading(false)
        setCollectionsError(msg.message)
        return
      }
      if (msg.type === 'progress') return
      if (msg.type === 'success') {
        setStatus('success')
        setErrorMessage(null)
        setPushSummary(msg.push ?? null)
        if (!msg.tokens) {
          // The push is done but the token list did not load: let the screens fetch it again.
          setModuleCache({})
          setLastSynced(formatSyncTime(new Date()))
          return
        }
        const syncedTokens = msg.tokens
        setTokens(syncedTokens)
        setConfig(prev => {
          const project = {
            projectId: prev.projectId,
            projectName: syncedTokens.projectName || prev.projectName,
          }

          return {
            ...prev,
            projectName: project.projectName,
            projects: upsertProject(prev.projects, project),
          }
        })
        const fetchedAt = Date.now()
        setModuleCache(Object.fromEntries(
          TOKEN_MODULES.map(module => [module, { status: 'success', fetchedAt }]),
        ) as ModuleCache)
        setLastSynced(formatSyncTime(new Date()))
      } else if (msg.type === 'error') {
        setPushReview(null)
        setAuthMessage(null)
        setStatus('error')
        setErrorMessage(msg.message)
      }
    }
    window.addEventListener('message', handler)
    return () => window.removeEventListener('message', handler)
  }, [])

  const handleCopy = (val: string) => {
    setCopiedValue(val)
    setTimeout(() => setCopiedValue(null), 1500)
    parent.postMessage({ pluginMessage: { type: 'copy', text: val } }, '*')
  }

  const handleSync = () => {
    if (!config.session || !config.projectId || !gateAction(config.capabilities, 'syncToFigma').allowed) return
    setStatus('syncing')
    setPullReport(null)
    setPushSummary(null)
    setPushReview(null)
    setErrorMessage(null)
    const projects = upsertProject(config.projects, activeProjectFromConfig(config))
    const msg: SyncMessage = {
      type:      'sync',
      projectId: config.projectId,
      projectName: config.projectName,
      activeProjectId: config.projectId,
      projects,
    }
    setConfig(prev => ({ ...prev, projects, activeProjectId: config.projectId }))
    parent.postMessage({ pluginMessage: msg }, '*')
  }

  const handleApplyPush = (decisions: PushDecisions) => {
    if (!pushReview) return
    setStatus('syncing')
    setErrorMessage(null)
    setPushReview(null)
    parent.postMessage({ pluginMessage: { type: 'push-apply', projectId: pushReview.projectId, decisions } }, '*')
  }

  const handleCancelPush = () => {
    setPushReview(null)
    setStatus('idle')
    parent.postMessage({ pluginMessage: { type: 'push-cancel' } }, '*')
  }

  const handlePull = () => {
    if (!config.session || !config.projectId || !gateAction(config.capabilities, 'pullFromFigma').allowed) return
    if (pushReview) parent.postMessage({ pluginMessage: { type: 'push-cancel' } }, '*')
    setStatus('pulling')
    setPullReport(null)
    setPushSummary(null)
    setPushReview(null)
    setErrorMessage(null)
    parent.postMessage({
      pluginMessage: {
        type:      'pull',
        projectId: config.projectId,
      }
    }, '*')
  }

  const handleLoadCollection = (module: TokenModule, options: { force?: boolean } = {}) => {
    if (!config.session || !config.projectId) return
    if (config.capabilities?.actions.readTokens.allowed === false) {
      setModuleCache(prev => ({
        ...prev,
        [module]: {
          status: 'error',
          error: 'You do not have permission to perform this action.',
        },
      }))
      return
    }
    const entry = moduleCache[module]

    if (!options.force && entry?.status === 'loading') {
      console.log('[UISqueezy UI] Fetch module skipped: already loading', module)
      return
    }

    if (!options.force && isFresh(entry)) {
      console.log('[UISqueezy UI] Fetch module skipped: cache hit', module)
      return
    }

    console.log('[UISqueezy UI] Fetch module requested:', module)
    setModuleCache(prev => ({
      ...prev,
      [module]: {
        ...prev[module],
        status: 'loading',
        error: undefined,
      },
    }))
    parent.postMessage({
      pluginMessage: {
        type: 'fetch-module',
        projectId: config.projectId,
        module,
      },
    }, '*')
  }

  const handleOpenVariables = () => {
    setScreen('variables')
    handleLoadCollection('colors')
  }

  const handleOpenCollections = () => {
    setScreen('collections')
    requestCollections()
  }

  const handleSaveAndSync = (newConfig: Config) => {
    const projects = upsertProject(newConfig.projects, activeProjectFromConfig(newConfig))
    const nextConfig = { ...newConfig, projects, activeProjectId: newConfig.projectId }
    setConfig(nextConfig)
    clearCollectionsState()
    setScreen('home')
    setStatus('syncing')
    setPullReport(null)
    setPushSummary(null)
    setPushReview(null)
    setErrorMessage(null)
    const msg: SyncMessage = {
      type:      'sync',
      projectId: nextConfig.projectId,
      projectName: nextConfig.projectName,
      activeProjectId: nextConfig.activeProjectId,
      projects,
    }
    parent.postMessage({ pluginMessage: msg }, '*')
  }

  const handleSave = (newConfig: Config) => {
    const projects = upsertProject(newConfig.projects, activeProjectFromConfig(newConfig))
    const nextConfig = { ...newConfig, projects, activeProjectId: newConfig.projectId }
    setConfig(nextConfig)
    clearCollectionsState()
    parent.postMessage({
      pluginMessage: {
        type:        'save-config',
        projectId:   nextConfig.projectId,
        projectName: nextConfig.projectName,
        activeProjectId: nextConfig.activeProjectId,
        projects,
      },
    }, '*')
    parent.postMessage({
      pluginMessage: {
        type: 'fetch-module',
        projectId: nextConfig.projectId,
        module: 'colors',
      },
    }, '*')
  }

  const handleSelectProject = (projectId: string) => {
    setPullReport(null)
    setPushSummary(null)
    setPushReview(null)
    const project = config.projects.find(item => item.projectId === projectId)
    if (!project) return

    const nextConfig = {
      ...config,
      ...project,
      projectName: project.projectName,
      activeProjectId: project.projectId,
    }

    setConfig(nextConfig)
    setTokens(null)
    setModuleCache({})
    clearCollectionsState()
    parent.postMessage({
      pluginMessage: {
        type: 'save-config',
        projectId: nextConfig.projectId,
        projectName: nextConfig.projectName,
        activeProjectId: nextConfig.activeProjectId,
        projects: nextConfig.projects,
      },
    }, '*')
  }

  const handleSelectOrganization = (organizationId: string) => {
    if (organizationId === config.organizationId) return
    setPullReport(null)
    setPushSummary(null)
    setPushReview(null)
    setTokens(null)
    setModuleCache({})
    clearCollectionsState()
    setConfig(prev => ({ ...prev, organizationId }))
    parent.postMessage({ pluginMessage: { type: 'select-organization', organizationId } }, '*')
  }

  const handleRemoveProject = (projectId: string) => {
    const projects = config.projects.filter(project => project.projectId !== projectId)
    const nextProject = projects[0]
    const nextConfig: Config = {
      projectId: nextProject?.projectId || '',
      projectName: nextProject?.projectName || '',
      activeProjectId: nextProject?.projectId || '',
      projects,
      session: config.session,
      availableProjects: config.availableProjects.filter(project => project.id !== projectId),
      capabilities: config.capabilities?.projectId === nextProject?.projectId ? config.capabilities : null,
    }

    setConfig(nextConfig)
    setTokens(null)
    setModuleCache({})
    clearCollectionsState()

    if (!nextProject) {
      parent.postMessage({ pluginMessage: { type: 'disconnect' } }, '*')
      return
    }

    parent.postMessage({
      pluginMessage: {
        type: 'save-config',
        projectId: nextConfig.projectId,
        projectName: nextConfig.projectName,
        activeProjectId: nextConfig.activeProjectId,
        projects,
      },
    }, '*')
  }

  const screenTitle: Record<Screen, string> = {
    home:      'Overview',
    variables: 'Tokens',
    collections: 'Collections',
    settings:  'Settings',
  }

  const handleStartPluginLogin = () => {
    setAuthMessage('Opening UISqueezy sign in...')
    setErrorMessage(null)
    parent.postMessage({ pluginMessage: { type: 'start-plugin-login' } }, '*')
  }

  const handlePluginLogout = () => {
    setPullReport(null)
    setPushSummary(null)
    setPushReview(null)
    setConfig({ projectId: '', projectName: '', activeProjectId: '', projects: [], session: null, availableProjects: [], capabilities: null })
    setTokens(null)
    setModuleCache({})
    clearCollectionsState()
    setLastSynced(null)
    setErrorMessage(null)
    setAuthMessage(null)
    setStatus('idle')
    parent.postMessage({ pluginMessage: { type: 'plugin-logout' } }, '*')
  }

  return (
    <div style={{ position: 'relative', display: 'flex', height: '100vh', minWidth: 720, minHeight: 520, fontFamily: 'var(--font)', background: 'var(--bg)', color: 'var(--ink)', WebkitFontSmoothing: 'antialiased' }}>

      {/* Sidebar */}
      <div style={{ width: 60, flexShrink: 0, borderRight: '1px solid var(--line)', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 12, background: 'var(--bg-muted)' }}>
        <div style={{ marginBottom: 14, padding: '4px 0' }}>
          <Logo />
        </div>
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
          <NavItem icon={<HomeIcon active={screen === 'home'} />} label="Home" active={screen === 'home'} onClick={() => setScreen('home')} />
          <NavItem icon={<VariablesIcon active={screen === 'variables'} />} label="Tokens" active={screen === 'variables'} onClick={handleOpenVariables} badge={tokenCount || undefined} />
          <NavItem icon={<CollectionsIcon active={screen === 'collections'} />} label="Collections" active={screen === 'collections'} onClick={handleOpenCollections} badge={figmaCollections.length || undefined} />
        </div>
        <div style={{ flex: 1 }} />
        <NavItem icon={<SettingsIcon active={screen === 'settings'} />} label="Settings" active={screen === 'settings'} onClick={() => setScreen('settings')} />
        <div style={{ height: 8 }} />
      </div>

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ height: 44, padding: '0 16px', borderBottom: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexShrink: 0 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0, fontSize: 12, color: 'var(--mid)' }}>
            {config.projectName && screen !== 'settings' && (
              <>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{config.projectName}</span>
                <span style={{ color: 'var(--soft)' }}>/</span>
              </>
            )}
            <span style={{ fontWeight: 700, color: 'var(--ink)' }}>{screenTitle[screen]}</span>
          </span>
          {screen === 'home' && tokenCount > 0 && (
            <span style={{ border: '1px solid var(--line-2)', color: 'var(--ink-2)', fontSize: 10.5, fontWeight: 600, padding: '2px 8px', borderRadius: 999, fontVariantNumeric: 'tabular-nums' }}>{tokenCount} synced</span>
          )}
        </div>

        <div style={{ flex: 1, overflow: 'hidden' }}>
          {screen === 'home' && (
            <HomeScreen config={config} status={status} errorMessage={errorMessage} lastSynced={lastSynced} tokenCount={tokenCount} collectionsCount={figmaCollections.length || null} onSync={handleSync} onPull={handlePull} onGoVariables={handleOpenVariables} onGoSettings={() => setScreen('settings')} onSignIn={handleStartPluginLogin} authMessage={authMessage} pullReport={pullReport} onDismissPullReport={() => setPullReport(null)} signInNotice={signInNotice} pushSummary={pushSummary} pushReview={pushReview} onApplyPush={handleApplyPush} onCancelPush={handleCancelPush} />
          )}
          {screen === 'variables' && (
            <VariablesScreen
              tokens={tokens}
              onCopy={handleCopy}
              copiedValue={copiedValue}
              moduleCache={moduleCache}
              onLoadCollection={handleLoadCollection}
              isAuthenticated={Boolean(config.session)}
              onSignIn={handleStartPluginLogin}
            />
          )}
          {screen === 'collections' && (
            <CollectionsScreen
              collections={figmaCollections}
              selectedCollectionId={selectedFigmaCollectionId}
              detail={figmaCollectionDetail}
              isAuthenticated={Boolean(config.session)}
              isLoading={collectionsLoading}
              error={collectionsError}
              onSignIn={handleStartPluginLogin}
              onRefresh={() => requestCollections()}
              onSelectCollection={(collectionId) => {
                selectedFigmaCollectionIdRef.current = collectionId
                setSelectedFigmaCollectionId(collectionId)
                setFigmaCollectionDetail(null)
                requestCollectionDetail(collectionId)
              }}
            />
          )}
          {screen === 'settings' && (
            <SettingsScreen config={config} onSave={handleSave} onSaveAndSync={handleSaveAndSync} onSelectProject={handleSelectProject} onSelectOrganization={handleSelectOrganization} onRemoveProject={handleRemoveProject} onSignIn={handleStartPluginLogin} onLogout={handlePluginLogout} authMessage={authMessage} authError={!config.session && status === 'error' ? errorMessage : null} signInNotice={signInNotice} />
          )}
        </div>
        <HomeFooter />
      </div>
      <PluginResizeHandle corner="left" />
      <PluginResizeHandle corner="right" />
    </div>
  )
}
