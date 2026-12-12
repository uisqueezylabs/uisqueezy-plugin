/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { usePlugin } from '@/hooks'
import { SettingsScreen } from '@/screens/settings/settings-screen'

/** The Settings screen, fed from the plugin controller. */
export function SettingsRoute() {
  const app = usePlugin()
  const { config, sync, auth, designTokens, actions } = app
  return (
    <SettingsScreen
      config={config}
      onSave={actions.saveConfig}
      onSaveAndSync={actions.saveConfigAndSync}
      onSelectProject={actions.switchProject}
      onSelectOrganization={actions.switchOrganization}
      onRemoveProject={actions.forgetProject}
      onSignIn={actions.signIn}
      onLogout={actions.signOut}
      authMessage={auth.authMessage}
      authError={!config.session && sync.status === 'error' ? sync.errorMessage : null}
      signInNotice={auth.signInNotice}
      onRenewFileIdentity={designTokens.source === 'uisqueezy' ? designTokens.renewFileIdentity : undefined}
    />
  )
}
