import React, { useState, useEffect } from 'react'
import type { SyncMessage, UIMessage, TokenResponse } from './types'
import type { Screen, StatusType, Config } from './types/index'

import { Logo, HomeIcon, VariablesIcon, SettingsIcon } from './components/Icons'
import { NavItem } from './components/NavItem'
import { HomeScreen } from './screens/HomeScreen'
import { VariablesScreen } from './screens/VariablesScreen'
import { SettingsScreen } from './screens/SettingsScreen'
import { formatSyncTime } from './utils/date'

export default function App() {
  const [screen, setScreen]           = useState<Screen>('home')
  const [status, setStatus]           = useState<StatusType>('idle')
  const [tokens, setTokens]           = useState<TokenResponse | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [lastSynced, setLastSynced]   = useState<string | null>(null)
  const [copiedValue, setCopiedValue] = useState<string | null>(null)
  const [config, setConfig]           = useState<Config>({
    apiKey: '', projectId: '', projectName: '',
  })

  const tokenCount = tokens ? (
    tokens.palette.length + tokens.successColor.length +
    tokens.warnColor.length + tokens.infoColor.length + tokens.errorColor.length +
    (tokens.radii?.length || 0) + (tokens.spacing?.length || 0) +
    (tokens.shadow?.length || 0) + (tokens.size?.length || 0) +
    (tokens.breakpoint?.length || 0) + (tokens.zIndices?.length || 0) +
    (tokens.typography ? 2 + (tokens.typography.base?.length || 0) +
      (tokens.typography.fontSizeHeading?.length || 0) + (tokens.typography.fontSizeBody?.length || 0) +
      (tokens.typography.letterSpacing?.length || 0) + (tokens.typography.lineHeight?.length || 0) +
      (tokens.typography.customTokens?.length || 0) : 0)
  ) : 0

  useEffect(() => {
    const handler = (event: MessageEvent) => {
      const msg = event.data.pluginMessage as UIMessage
      if (!msg) return

      if (msg.type === 'init') {
        setConfig(prev => ({
          ...prev,
          projectId:   msg.projectId   || prev.projectId,
          apiKey:      msg.apiKey      || prev.apiKey,
          projectName: msg.projectName ?? prev.projectName,
        }))
        return
      }
      if (msg.type === 'pull-success') {
        setStatus('pull-success')
        setTimeout(() => setStatus('idle'), 3000)
        return
      }
      if (msg.type === 'progress') return
      if (msg.type === 'success') {
        setStatus('success')
        setErrorMessage(null)
        setTokens(msg.tokens)
        if (msg.tokens.projectName) {
          setConfig(prev => ({ ...prev, projectName: msg.tokens.projectName }))
        }
        setLastSynced(formatSyncTime(new Date()))
      } else if (msg.type === 'error') {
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
    if (!config.apiKey || !config.projectId) return
    setStatus('syncing')
    setErrorMessage(null)
    const msg: SyncMessage = {
      type:      'sync',
      apiKey:    config.apiKey,
      projectId: config.projectId,
      projectName: config.projectName,
    }
    parent.postMessage({ pluginMessage: msg }, '*')
  }

  const handlePull = () => {
    if (!config.apiKey || !config.projectId) return
    setStatus('pulling')
    setErrorMessage(null)
    parent.postMessage({
      pluginMessage: {
        type:      'pull',
        apiKey:    config.apiKey,
        projectId: config.projectId,
      }
    }, '*')
  }

  const handleSaveAndSync = (newConfig: Config) => {
    setConfig(newConfig)
    setScreen('home')
    setStatus('syncing')
    setErrorMessage(null)
    const msg: SyncMessage = {
      type:      'sync',
      apiKey:    newConfig.apiKey,
      projectId: newConfig.projectId,
      projectName: newConfig.projectName,
    }
    parent.postMessage({ pluginMessage: msg }, '*')
  }

  const handleSave = (newConfig: Config) => {
    setConfig(newConfig)
    parent.postMessage({
      pluginMessage: {
        type:        'save-config',
        apiKey:      newConfig.apiKey,
        projectId:   newConfig.projectId,
        projectName: newConfig.projectName,
      },
    }, '*')
  }

  const handleDisconnect = () => {
    setConfig({ apiKey: '', projectId: '', projectName: '' })
    setTokens(null)
    setLastSynced(null)
    setErrorMessage(null)
    setStatus('idle')
    parent.postMessage({ pluginMessage: { type: 'disconnect' } }, '*')
  }

  const screenTitle: Record<Screen, string> = {
    home:      'UISqueezy',
    variables: 'Variables',
    settings:  'Settings',
  }

  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: "'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", background: '#fff', WebkitFontSmoothing: 'antialiased' }}>

      {/* Sidebar */}
      <div style={{ width: 56, flexShrink: 0, borderRight: '1px solid #f3f4f6', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 12, background: '#fafafa' }}>
        <div style={{ marginBottom: 16, padding: '4px 0' }}>
          <Logo />
        </div>
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
          <NavItem icon={<HomeIcon active={screen === 'home'} />} label="Home" active={screen === 'home'} onClick={() => setScreen('home')} />
          <NavItem icon={<VariablesIcon active={screen === 'variables'} />} label="Vars" active={screen === 'variables'} onClick={() => setScreen('variables')} badge={tokenCount || undefined} />
        </div>
        <div style={{ flex: 1 }} />
        <NavItem icon={<SettingsIcon active={screen === 'settings'} />} label="Settings" active={screen === 'settings'} onClick={() => setScreen('settings')} />
        <div style={{ height: 8 }} />
      </div>

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '10px 14px 9px', borderBottom: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: '#111827', letterSpacing: '-0.01em' }}>{screenTitle[screen]}</span>
          {screen === 'home' && tokenCount > 0 && (
            <span style={{ background: '#eef2ff', color: '#6C63FF', fontSize: 10, fontWeight: 600, padding: '2px 7px', borderRadius: 20 }}>{tokenCount} synced</span>
          )}
        </div>

        <div style={{ flex: 1, overflow: 'hidden' }}>
          {screen === 'home' && (
            <HomeScreen config={config} status={status} errorMessage={errorMessage} lastSynced={lastSynced} tokenCount={tokenCount} onSync={handleSync} onPull={handlePull} onGoVariables={() => setScreen('variables')} />
          )}
          {screen === 'variables' && (
            <VariablesScreen tokens={tokens} onCopy={handleCopy} copiedValue={copiedValue} />
          )}
          {screen === 'settings' && (
            <SettingsScreen config={config} onSave={handleSave} onSaveAndSync={handleSaveAndSync} onDisconnect={handleDisconnect} />
          )}
        </div>
      </div>
    </div>
  )
}
