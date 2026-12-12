/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useAuthState } from '@/hooks/useAuthState'
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard'
import { useDesignTokens } from '@/hooks/useDesignTokens'
import { useFigmaCollections } from '@/hooks/useFigmaCollections'
import { useLatest } from '@/hooks/useLatest'
import { usePluginMessage } from '@/hooks/usePluginMessage'
import { useSyncDiff } from '@/hooks/useSyncDiff'
import { useSyncState } from '@/hooks/useSyncState'
import { useTokenExport } from '@/hooks/useTokenExport'
import { useTokenModules } from '@/hooks/useTokenModules'
import { CURRENT } from '@/i18n'
import { RoutePaths } from '@/routes/route-paths'
import type { IPushDecisions } from '@/shared'
import { ActionGate, TokenHealth } from '@/shared'
import type {
  EditorKind,
  IConfig,
  IDesignTokenFocus,
  IInspectSelection,
  ISaveConfigMessage,
  ISyncMessage,
  Screen,
  UIMessage,
} from '@/types'
import {
  applyInitMessage,
  applyProjectsMessage,
  EMPTY_CONFIG,
  endSession,
  postToPlugin,
  removeProject,
  renameActiveProject,
  selectProject,
  withActiveProject,
} from '@/utils'

const PULL_SUCCESS_STATUS_MS = 3000

function saveConfigMessage(config: IConfig): ISaveConfigMessage {
  return {
    type: 'save-config',
    projectId: config.projectId,
    projectName: config.projectName,
    activeProjectId: config.activeProjectId,
    projects: config.projects,
  }
}

function syncMessage(config: IConfig): ISyncMessage {
  return {
    type: 'sync',
    projectId: config.projectId,
    projectName: config.projectName,
    activeProjectId: config.activeProjectId,
    projects: config.projects,
  }
}

/** Route state of the Collections screen when it opens on one token. */
interface ITokenFocusState {
  focus?: IDesignTokenFocus
}

/**
 * Root state of the plugin UI: composes the domain hooks, routes messages from the plugin sandbox to them,
 * and exposes the actions the screens call.
 * The active screen is the router's location (`RoutePaths`); it must run inside the router.
 * Messages for a project other than the active one are dropped, because the user may have switched projects while a fetch was running.
 */
export function usePluginController() {
  const location = useLocation()
  const routerNavigate = useNavigate()
  const screen = RoutePaths.screenOf(location.pathname)
  const tokenFocus = (location.state as ITokenFocusState | null)?.focus ?? null
  const setScreen = (next: Screen, options?: { replace?: boolean }) => routerNavigate(RoutePaths.of(next), options)
  const [editor, setEditor] = useState<EditorKind>('figma')
  const [inspectSelection, setInspectSelection] = useState<IInspectSelection | null>(null)
  const [devNames, setDevNames] = useState<Record<string, string>>({})
  const [config, setConfig] = useState<IConfig>(EMPTY_CONFIG)
  const activeProjectIdRef = useLatest(config.projectId)

  const sync = useSyncState()
  const auth = useAuthState()
  const tokenModules = useTokenModules(config)
  const collections = useFigmaCollections(config)
  const designTokens = useDesignTokens(config)
  const health = useMemo(() => (designTokens.view ? TokenHealth.check(designTokens.view) : null), [designTokens.view])
  const exporter = useTokenExport(config)
  const syncDiff = useSyncDiff(config)
  const [creatingProject, setCreatingProject] = useState(false)
  const [createProjectError, setCreateProjectError] = useState<string | null>(null)
  const clipboard = useCopyToClipboard()

  const resetProjectData = () => {
    tokenModules.reset()
    collections.reset()
    designTokens.reset()
    exporter.reset()
    syncDiff.reset()
  }

  const isActiveProject = (projectId: string) => projectId === activeProjectIdRef.current
  const designTokensKeyRef = useLatest(designTokens.key)

  const handleMessage = (msg: UIMessage) => {
    switch (msg.type) {
      case 'init':
        if (msg.notice) auth.setSignInNotice(msg.notice)
        setConfig((prev) => applyInitMessage(prev, msg))
        if (msg.editor === 'dev') {
          setEditor('dev')
          setScreen('inspect', { replace: true })
          postToPlugin({ type: 'fetch-dev-names' })
        }
        return
      case 'inspect-selection':
        setInspectSelection(msg.selection)
        return
      case 'dev-names-success':
        setDevNames(msg.names)
        return
      case 'auth-progress':
        auth.setAuthMessage(msg.message)
        sync.setStatus('idle')
        return
      case 'push-review':
        sync.setPushReview(msg.review)
        sync.setStatus('reviewing')
        setScreen('home')
        return
      case 'session-ended':
        sync.clearOutcome()
        setConfig(endSession)
        resetProjectData()
        auth.setAuthMessage(null)
        sync.setStatus('error')
        sync.setErrorMessage(msg.message)
        return
      case 'auth-expired':
        auth.setAuthMessage(msg.message)
        sync.setStatus('error')
        sync.setErrorMessage(msg.message)
        return
      case 'auth-success':
      case 'projects-success':
        if (msg.type === 'auth-success') auth.setSignInNotice(null)
        auth.setAuthMessage(null)
        sync.setErrorMessage(null)
        setConfig((prev) => applyProjectsMessage(prev, msg))
        collections.reset()
        return
      case 'create-project-success':
        setCreatingProject(false)
        setCreateProjectError(null)
        resetProjectData()
        setScreen('home')
        return
      case 'create-project-error':
        setCreatingProject(false)
        setCreateProjectError(msg.message)
        return
      case 'capabilities-success':
        setConfig((prev) => ({ ...prev, capabilities: msg.capabilities }))
        return
      case 'pull-success':
        designTokens.invalidate()
        exporter.invalidate()
        syncDiff.invalidate()
        sync.setPullReport(msg.report ?? null)
        sync.flashStatus('pull-success', PULL_SUCCESS_STATUS_MS)
        return
      case 'module-success': {
        if (!isActiveProject(msg.projectId)) return
        tokenModules.applyModuleSuccess(msg.module, msg.tokens)
        const projectName = msg.tokens.projectName
        if (projectName) setConfig((prev) => renameActiveProject(prev, projectName))
        return
      }
      case 'module-error':
        if (!isActiveProject(msg.projectId)) return
        tokenModules.applyModuleError(msg.module, msg.message)
        return
      case 'design-tokens-success':
        if (msg.projectId !== designTokensKeyRef.current) return
        designTokens.applySuccess(msg.view)
        return
      case 'export-modes-success':
        if (!isActiveProject(msg.projectId)) return
        exporter.applyModes(msg.axes, msg.bundleFormats)
        return
      case 'export-bundle-success':
        if (!isActiveProject(msg.projectId)) return
        exporter.applyBundleSuccess(msg.requestId, msg.results)
        return
      case 'export-bundle-error':
        if (!isActiveProject(msg.projectId)) return
        exporter.applyBundleError(msg.requestId, msg.message)
        return
      case 'export-success':
        if (!isActiveProject(msg.projectId)) return
        exporter.applySuccess(msg.requestId, msg.result)
        return
      case 'export-error':
        if (!isActiveProject(msg.projectId)) return
        exporter.applyError(msg.requestId, msg.message)
        return
      case 'sync-diff-success':
        syncDiff.applySuccess(msg.diff)
        return
      case 'sync-diff-error':
        syncDiff.applyError(msg.projectId, msg.message)
        return
      case 'local-export-source':
        exporter.applyLocalSource(msg)
        return
      case 'local-export-error':
        exporter.applyLocalError(msg.purpose, msg.requestId, msg.message)
        return
      case 'local-read-progress':
        designTokens.applyProgress(msg.done, msg.total)
        return
      case 'design-tokens-error':
        if (msg.projectId !== designTokensKeyRef.current) return
        designTokens.applyError(msg.message)
        return
      case 'collections-success':
        if (!isActiveProject(msg.projectId)) return
        collections.applyCollections(msg)
        return
      case 'collection-detail-success':
        if (!isActiveProject(msg.projectId)) return
        collections.applyDetail(msg)
        return
      case 'collections-error':
        if (!isActiveProject(msg.projectId)) return
        collections.applyError(msg)
        return
      case 'progress':
        sync.applyProgress(msg.message, msg.stage ?? null)
        return
      case 'success': {
        sync.setStatus('success')
        sync.setErrorMessage(null)
        sync.setPushSummary(msg.push ?? null)
        const syncedTokens = msg.tokens
        if (syncedTokens) {
          tokenModules.applySyncedTokens(syncedTokens)
          setConfig((prev) => renameActiveProject(prev, syncedTokens.projectName))
        } else {
          tokenModules.invalidate()
        }
        designTokens.invalidate()
        exporter.invalidate()
        syncDiff.invalidate()
        sync.markSynced()
        return
      }
      case 'error':
        sync.setPushReview(null)
        auth.setAuthMessage(null)
        sync.setStatus('error')
        sync.setErrorMessage(msg.message)
        return
    }
  }

  usePluginMessage(handleMessage)

  // Home of a linked design tokens project shows how the file and the project differ
  // biome-ignore lint/correctness/useExhaustiveDependencies: load only reads the latest state
  useEffect(() => {
    if (screen === 'home' && syncDiff.enabled && syncDiff.status === 'idle') syncDiff.load()
  }, [screen, syncDiff.enabled, syncDiff.status, config.projectId])

  const startSync = (nextConfig: IConfig) => {
    sync.setStatus('syncing')
    sync.clearOutcome()
    sync.setErrorMessage(null)
    postToPlugin(syncMessage(nextConfig))
  }

  const syncToFigma = () => {
    if (!config.session || !config.projectId || !ActionGate.forAction(config.capabilities, 'syncToFigma').allowed)
      return
    const nextConfig = withActiveProject(config)
    setConfig((prev) => ({ ...prev, projects: nextConfig.projects, activeProjectId: nextConfig.activeProjectId }))
    startSync(nextConfig)
  }

  const pullFromFigma = () => {
    if (!config.session || !config.projectId || !ActionGate.forAction(config.capabilities, 'pullFromFigma').allowed)
      return
    if (sync.pushReview) postToPlugin({ type: 'push-cancel' })
    sync.setStatus('pulling')
    sync.clearOutcome()
    sync.setErrorMessage(null)
    postToPlugin({ type: 'pull', projectId: config.projectId })
  }

  const applyPush = (decisions: IPushDecisions) => {
    if (!sync.pushReview) return
    sync.setStatus('syncing')
    sync.setErrorMessage(null)
    sync.setPushReview(null)
    postToPlugin({ type: 'push-apply', projectId: sync.pushReview.projectId, decisions })
  }

  const cancelPush = () => {
    sync.setPushReview(null)
    sync.setStatus('idle')
    postToPlugin({ type: 'push-cancel' })
  }

  const navigate = (next: Screen) => setScreen(next)

  /** Data a screen needs when it opens, whichever way the route changed (sidebar, a link, the sandbox). */
  const enterScreen = (next: Screen) => {
    if (editor === 'dev' && next === 'variables') {
      // The file may have changed while Dev Mode was open: read it and its CSS names again
      designTokens.load({ force: true, quiet: true })
      postToPlugin({ type: 'fetch-dev-names' })
      return
    }
    if (next === 'export') {
      if (designTokens.enabled) designTokens.load()
      return
    }
    if (designTokens.enabled && (next === 'variables' || next === 'collections')) {
      // The open file may have changed since the last read: read it again (the screen keeps showing the last one).
      designTokens.load({ force: designTokens.source === 'figma', quiet: true })
      return
    }
    if (next === 'variables') {
      tokenModules.loadModule('colors')
      collections.request()
    }
    if (next === 'collections') collections.request()
  }

  const enterScreenRef = useLatest(enterScreen)
  // biome-ignore lint/correctness/useExhaustiveDependencies: each navigation has its own key, so opening the same screen again reads its data again
  useEffect(() => {
    enterScreenRef.current(RoutePaths.screenOf(location.pathname))
  }, [location.key, location.pathname, enterScreenRef])

  const saveConfig = (newConfig: IConfig) => {
    const nextConfig = withActiveProject(newConfig)
    setConfig(nextConfig)
    collections.reset()
    postToPlugin(saveConfigMessage(nextConfig))
    postToPlugin({ type: 'fetch-module', projectId: nextConfig.projectId, module: 'colors' })
  }

  const saveConfigAndSync = (newConfig: IConfig) => {
    const nextConfig = withActiveProject(newConfig)
    setConfig(nextConfig)
    collections.reset()
    setScreen('home')
    startSync(nextConfig)
  }

  const switchProject = (projectId: string) => {
    sync.clearOutcome()
    const nextConfig = selectProject(config, projectId)
    if (!nextConfig) return

    // Linking a file that was not linked: Home shows the first pull and how the two differ
    if (!config.projectId) setScreen('home')
    setConfig(nextConfig)
    resetProjectData()
    postToPlugin(saveConfigMessage(nextConfig))
  }

  /** A new, empty design tokens project for the open file; the file is linked to it. */
  const createProject = (name: string) => {
    if (creatingProject || !config.session) return
    setCreatingProject(true)
    setCreateProjectError(null)
    postToPlugin({ type: 'create-project', name })
  }

  const switchOrganization = (organizationId: string) => {
    if (organizationId === config.organizationId) return
    sync.clearOutcome()
    resetProjectData()
    setConfig((prev) => ({ ...prev, organizationId }))
    postToPlugin({ type: 'select-organization', organizationId })
  }

  const forgetProject = (projectId: string) => {
    const nextConfig = removeProject(config, projectId)
    setConfig(nextConfig)
    resetProjectData()
    // An empty project unlinks the file: it shows its own tokens again
    postToPlugin(saveConfigMessage(nextConfig))
  }

  const signIn = () => {
    auth.setAuthMessage(CURRENT.t('common.openingSignIn'))
    sync.setErrorMessage(null)
    postToPlugin({ type: 'start-plugin-login' })
  }

  const signOut = () => {
    sync.clearOutcome()
    setConfig(EMPTY_CONFIG)
    resetProjectData()
    sync.setLastSynced(null)
    sync.setErrorMessage(null)
    auth.setAuthMessage(null)
    sync.setStatus('idle')
    postToPlugin({ type: 'plugin-logout' })
  }

  return {
    screen,
    navigate,
    config,
    /** `dev`: Figma Dev Mode, read only. */
    editor,
    devMode: {
      selection: inspectSelection,
      names: devNames,
    },
    isAuthenticated: Boolean(config.session),
    sync: {
      status: sync.status,
      errorMessage: sync.errorMessage,
      lastSynced: sync.lastSynced,
      pullReport: sync.pullReport,
      pushSummary: sync.pushSummary,
      pushReview: sync.pushReview,
      progress: sync.progress,
      dismissPullReport: () => sync.setPullReport(null),
    },
    auth: {
      authMessage: auth.authMessage,
      signInNotice: auth.signInNotice,
    },
    tokens: {
      tokens: tokenModules.tokens,
      tokenCount: tokenModules.tokenCount,
      moduleCache: tokenModules.moduleCache,
      loadModule: tokenModules.loadModule,
      copiedValue: clipboard.copiedValue,
      copy: clipboard.copy,
    },
    designTokens: {
      enabled: designTokens.enabled,
      source: designTokens.source,
      view: designTokens.view,
      status: designTokens.status,
      error: designTokens.error,
      fetchedAt: designTokens.fetchedAt,
      count: designTokens.count,
      progress: designTokens.progress,
      load: () => designTokens.load(),
      refresh: () => designTokens.load({ force: true }),
      reload: () => designTokens.load({ force: true, quiet: true }),
      renewFileIdentity: designTokens.renewFileIdentity,
      health,
      focus: tokenFocus,
      showToken: (focus: IDesignTokenFocus) => {
        routerNavigate(RoutePaths.COLLECTIONS, { state: { focus } satisfies ITokenFocusState })
      },
    },
    projectCreation: {
      creating: creatingProject,
      error: createProjectError,
    },
    syncDiff: {
      enabled: syncDiff.enabled,
      diff: syncDiff.diff,
      status: syncDiff.status,
      error: syncDiff.error,
    },
    exports: {
      axes: exporter.axes,
      options: exporter.options,
      result: exporter.result,
      status: exporter.status,
      error: exporter.error,
      stale: exporter.stale,
      stage: exporter.stage,
      open: exporter.open,
      update: exporter.update,
      generate: exporter.generate,
      back: exporter.back,
      retry: exporter.retry,
      bundleFormats: exporter.bundleFormats,
      bundleStatus: exporter.bundleStatus,
      bundleError: exporter.bundleError,
      downloadBundle: exporter.downloadBundle,
    },
    collections: {
      collections: collections.collections,
      selectedId: collections.selectedId,
      detail: collections.detail,
      isLoading: collections.isLoading,
      error: collections.error,
      refresh: () => collections.request(),
      select: collections.select,
    },
    actions: {
      createProject,
      syncToFigma,
      pullFromFigma,
      applyPush,
      cancelPush,
      saveConfig,
      saveConfigAndSync,
      switchProject,
      switchOrganization,
      forgetProject,
      signIn,
      signOut,
    },
  }
}

export type PluginController = ReturnType<typeof usePluginController>
