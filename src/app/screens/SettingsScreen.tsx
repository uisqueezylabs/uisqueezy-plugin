import React from 'react'
import { useEffect, useState } from 'react'
import type { Config } from '../types'

interface SettingsScreenProps {
  config: Config
  onSave: (c: Config) => void
  onSaveAndSync: (c: Config) => void
  onDisconnect: () => void
  onSelectProject: (projectId: string) => void
  onRemoveProject: (projectId: string) => void
}

export function SettingsScreen({ config, onSave, onSaveAndSync, onDisconnect, onSelectProject, onRemoveProject }: SettingsScreenProps) {
  const [apiKey, setApiKey]       = useState(config.apiKey)
  const [projectId, setProjectId] = useState(config.projectId)
  const [isAddingProject, setIsAddingProject] = useState(false)
  const [showKey, setShowKey]     = useState(false)
  const [saved, setSaved]         = useState(false)
  const [focused, setFocused]     = useState<string | null>(null)

  useEffect(() => {
    setApiKey(config.apiKey)
    setProjectId(config.projectId)
    setSaved(false)
    setIsAddingProject(false)
  }, [config.apiKey, config.projectId])

  const isValid = apiKey.trim().length > 0 && projectId.trim().length > 0
  const isExistingProject = config.projects.some(project => project.projectId === projectId.trim())
  const formTitle = isAddingProject || !config.projectId ? 'New Project' : 'Active Project'
  const primaryLabel = isAddingProject ? 'Add & Sync' : 'Save & Sync'
  const secondaryLabel = saved ? 'Saved' : isAddingProject ? 'Add project' : 'Save only'

  const inputStyle = (field: string): React.CSSProperties => ({
    width: '100%', padding: '8px 10px',
    border: `1px solid ${focused === field ? '#6C63FF' : '#e5e7eb'}`,
    boxShadow: focused === field ? '0 0 0 3px rgba(108,99,255,0.12)' : 'none',
    borderRadius: 8, fontSize: 12, color: '#111827',
    background: '#fff', outline: 'none', transition: 'all 0.15s', fontFamily: 'inherit',
  })

  const buildConfig = (): Config => {
    const nextProjectId = projectId.trim()

    return {
      ...config,
      apiKey:      apiKey.trim(),
      projectId:   nextProjectId,
      activeProjectId: nextProjectId,
      projectName: nextProjectId === config.projectId ? config.projectName : '',
      projects: config.projects || [],
    }
  }

  const handleAddProjectMode = () => {
    setIsAddingProject(true)
    setApiKey('')
    setProjectId('')
    setSaved(false)
  }

  const handleCancelAddProject = () => {
    setIsAddingProject(false)
    setApiKey(config.apiKey)
    setProjectId(config.projectId)
    setSaved(false)
  }

  const handleSave = () => {
    onSave(buildConfig())
    setIsAddingProject(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleSaveAndSync = () => {
    onSaveAndSync(buildConfig())
    setIsAddingProject(false)
  }

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14, height: '100%', overflowY: 'auto' }}>
      <div style={{ fontSize: 11, fontWeight: 600, color: '#374151', marginBottom: -6 }}>Connection</div>

      {config.projects.length > 0 && !isAddingProject && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 500, color: '#6b7280', flex: 1 }}>Saved Projects</label>
            <button
              onClick={handleAddProjectMode}
              style={{
                height: 30,
                border: 'none',
                borderRadius: 8,
                background: '#6C63FF',
                color: '#fff',
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 600,
                fontFamily: 'inherit',
                padding: '0 12px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                transition: 'background 0.15s',
              }}
            >
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              Add project
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {config.projects.map(project => {
              const active = !isAddingProject && project.projectId === config.projectId
              const displayName = project.projectName || `Project ${project.projectId.slice(0, 8)}`

              return (
                <div key={project.projectId} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button
                    onClick={() => {
                      onSelectProject(project.projectId)
                      setProjectId(project.projectId)
                      setApiKey(project.apiKey)
                      setIsAddingProject(false)
                      setSaved(false)
                    }}
                    style={{
                      flex: 1,
                      minWidth: 0,
                      height: 34,
                      border: `1px solid ${active ? '#c7d2fe' : '#e5e7eb'}`,
                      borderRadius: 8,
                      background: active ? '#eef2ff' : '#fff',
                      color: active ? '#4f46e5' : '#374151',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '0 10px',
                      fontFamily: 'inherit',
                    }}
                  >
                    <span style={{ width: 8, height: 8, borderRadius: 8, background: active ? '#4f46e5' : '#d1d5db', flexShrink: 0 }} />
                    <span style={{ minWidth: 0, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 11, fontWeight: 700, textAlign: 'left' }}>
                      {displayName}
                    </span>
                    <span style={{ fontSize: 10, color: active ? '#818cf8' : '#9ca3af', flexShrink: 0 }}>
                      {project.projectId.slice(0, 8)}
                    </span>
                  </button>
                  <button
                    title="Remove project"
                    onClick={() => onRemoveProject(project.projectId)}
                    style={{
                      width: 30,
                      height: 30,
                      border: '1px solid #fecaca',
                      borderRadius: 8,
                      background: '#fff',
                      color: '#dc2626',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                    </svg>
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      )}

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: config.projects.length > 0 ? -2 : 0 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#374151', flex: 1 }}>{formTitle}</div>
          {isAddingProject && config.projects.length > 0 && (
            <button
              onClick={handleCancelAddProject}
              style={{
                height: 30,
                border: '1px solid #e5e7eb',
                borderRadius: 8,
                background: 'transparent',
                color: '#6b7280',
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 500,
                fontFamily: 'inherit',
                padding: '0 12px',
                transition: 'all 0.15s',
            }}
          >
            Cancel
          </button>
        )}
      </div>

      <div>
        <label style={{ display: 'block', fontSize: 11, fontWeight: 500, color: '#6b7280', marginBottom: 5 }}>API Key</label>
        <div style={{ position: 'relative' }}>
          <input
            type={showKey ? 'text' : 'password'}
            value={apiKey}
            onChange={e => setApiKey(e.target.value)}
            placeholder="uisq_live_••••••••••••"
            style={{ ...inputStyle('apiKey'), paddingRight: 36 }}
            onFocus={() => setFocused('apiKey')}
            onBlur={() => setFocused(null)}
          />
          <button onClick={() => setShowKey(v => !v)} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', fontSize: 13 }}>
            {showKey ? '○' : '●'}
          </button>
        </div>
      </div>

      <div>
        <label style={{ display: 'block', fontSize: 11, fontWeight: 500, color: '#6b7280', marginBottom: 5 }}>Project ID</label>
        <input
          type="text"
          value={projectId}
          onChange={e => setProjectId(e.target.value)}
          placeholder="83cfd277-7fb4-43ef-81cb-…"
          style={inputStyle('projectId')}
          onFocus={() => setFocused('projectId')}
          onBlur={() => setFocused(null)}
        />
      </div>

      {!isAddingProject && isValid && !isExistingProject && (
        <div style={{ fontSize: 11, color: '#d97706', marginTop: -8 }}>
          This credential pair will be saved as a new project.
        </div>
      )}

      <div style={{ background: '#f9fafb', borderRadius: 8, padding: 12, border: '1px solid #f3f4f6' }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: '#374151', marginBottom: 8 }}>How to get credentials</div>
        {['Open UISqueezy and go to your project', 'Navigate to Project Settings → Figma Plugin', 'Copy your Project ID and API Key'].map((step, i) => (
          <div key={i} style={{ display: 'flex', gap: 8, marginBottom: i < 2 ? 6 : 0 }}>
            <span style={{ width: 16, height: 16, borderRadius: '50%', background: '#e5e7eb', fontSize: 9, fontWeight: 700, color: '#6b7280', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{i + 1}</span>
            <span style={{ fontSize: 11, color: '#6b7280', lineHeight: 1.4 }}>{step}</span>
          </div>
        ))}
      </div>

      <div style={{ flex: 1 }} />

      {/* Primary CTA: Save & go sync */}
      <button
        onClick={handleSaveAndSync}
        disabled={!isValid}
        style={{
          width: '100%', padding: '11px',
          background: isValid ? '#6C63FF' : '#e5e7eb',
          color: isValid ? '#fff' : '#9ca3af',
          border: 'none', borderRadius: 8, fontSize: 12, fontWeight: 600,
          cursor: isValid ? 'pointer' : 'not-allowed',
          fontFamily: 'inherit', transition: 'background 0.2s',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
          marginBottom: 8,
        }}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/>
          <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>
        </svg>
        {primaryLabel}
      </button>

      {/* Secondary: just save */}
      <button
        onClick={handleSave}
        disabled={!isValid}
        style={{
          width: '100%', padding: '9px',
          background: 'transparent',
          color: !isValid ? '#d1d5db' : saved ? '#16a34a' : '#6b7280',
          border: `1px solid ${saved ? '#bbf7d0' : '#e5e7eb'}`,
          borderRadius: 8, fontSize: 12, fontWeight: 500,
          cursor: isValid ? 'pointer' : 'not-allowed', fontFamily: 'inherit', transition: 'all 0.2s',
        }}
      >
        {secondaryLabel}
      </button>

      {(config.apiKey || config.projectId) && (
        <button
          onClick={() => {
            setApiKey('')
            setProjectId('')
            setSaved(false)
            if (config.projectId && config.projects.length > 1) {
              onRemoveProject(config.projectId)
            } else {
              onDisconnect()
            }
          }}
          style={{
            width: '100%', padding: '9px',
            background: 'transparent',
            color: '#dc2626',
            border: '1px solid #fecaca',
            borderRadius: 8, fontSize: 12, fontWeight: 500,
            cursor: 'pointer', fontFamily: 'inherit',
          }}
        >
          {config.projects.length > 1 ? 'Remove current project' : 'Disconnect project'}
        </button>
      )}
    </div>
  )
}
