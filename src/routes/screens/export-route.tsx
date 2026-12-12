/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { Navigate, useNavigate } from 'react-router'
import { usePlugin } from '@/hooks'
import { RoutePaths } from '@/routes/route-paths'
import { ExportScreen } from '@/screens/export/export-screen'

interface IExportRouteProps {
  /** `configure`: the options (`/export`); `result`: the rendered file (`/export/result`). */
  stage: 'configure' | 'result'
}

/** The Export screen, fed from the plugin controller. Generating opens the result page; back leaves it. */
export function ExportRoute({ stage }: IExportRouteProps) {
  const app = usePlugin()
  const navigate = useNavigate()
  const { config, designTokens, exports, actions } = app
  // Nothing generated (tokens changed, project switched): the result page has nothing to show
  if (stage === 'result' && exports.status === 'idle' && !exports.result) {
    return <Navigate to={RoutePaths.EXPORT} replace />
  }
  return (
    <ExportScreen
      projectName={config.projectName}
      projectId={app.isAuthenticated && designTokens.source !== 'figma' && config.projectId ? config.projectId : null}
      signedIn={app.isAuthenticated}
      canExport={app.isAuthenticated || designTokens.source === 'figma'}
      fromFigma={designTokens.source === 'figma'}
      axes={exports.axes}
      options={exports.options}
      result={exports.result}
      status={exports.status}
      error={exports.error}
      stale={exports.stale}
      stage={stage}
      bundleFormats={exports.bundleFormats}
      collections={
        designTokens.enabled
          ? (designTokens.view?.collections.map((collection) => ({ id: collection.id, name: collection.name })) ?? [])
          : null
      }
      health={designTokens.enabled ? designTokens.health : null}
      onShowToken={(issue) => {
        if (issue.collectionId) designTokens.showToken({ collectionId: issue.collectionId, name: issue.name })
      }}
      bundleStatus={exports.bundleStatus}
      bundleError={exports.bundleError}
      onDownloadBundle={exports.downloadBundle}
      onSignIn={actions.signIn}
      onOpen={exports.open}
      onChange={exports.update}
      onGenerate={() => {
        exports.generate()
        navigate(RoutePaths.EXPORT_RESULT)
      }}
      onBack={() => {
        exports.back()
        navigate(RoutePaths.EXPORT)
      }}
      onRetry={exports.retry}
    />
  )
}
