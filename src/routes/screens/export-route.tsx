/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { usePlugin } from '@/hooks'
import { ExportScreen } from '@/screens/export/export-screen'

/** The Export screen, fed from the plugin controller. */
export function ExportRoute() {
  const app = usePlugin()
  const { config, designTokens, exports, actions } = app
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
      stage={exports.stage}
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
      onGenerate={exports.generate}
      onBack={exports.back}
      onRetry={exports.retry}
    />
  )
}
