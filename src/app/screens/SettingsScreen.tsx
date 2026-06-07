import React from 'react'
import type { Config } from '../types'

interface SettingsScreenProps {
  config: Config
  onSave: (c: Config) => void
  onSaveAndSync: (c: Config) => void
  onDisconnect: () => void
  onSelectProject: (projectId: string) => void
  onRemoveProject: (projectId: string) => void
  onSignIn: () => void
  onLogout: () => void
  authMessage: string | null
}

export function SettingsScreen({
  config,
  onSave,
  onSaveAndSync,
  onDisconnect,
  onSelectProject,
  onRemoveProject,
  onSignIn,
  onLogout,
  authMessage,
}: SettingsScreenProps) {
  const isSignedIn = !!config.session
  const activeProject = config.availableProjects.find(project => project.id === config.projectId)
  const showCredits = config.capabilities?.planType === 'FREE'

  const selectProject = (projectId: string) => {
    const project = config.availableProjects.find(item => item.id === projectId)
    if (!project) return

    onSave({
      ...config,
      projectId: project.id,
      projectName: project.name,
      activeProjectId: project.id,
      projects: config.availableProjects.map(item => ({
        projectId: item.id,
        projectName: item.name,
      })),
    })
    onSelectProject(project.id)
  }

  if (!isSignedIn) {
    return (
      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14, height: '100%', overflowY: 'auto' }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: '#374151', marginBottom: -6 }}>Connection</div>

        <div style={{ background: '#f9fafb', border: '1px solid #f3f4f6', borderRadius: 8, padding: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#111827', marginBottom: 6 }}>Sign in to UISqueezy</div>
          <div style={{ fontSize: 11, color: '#6b7280', lineHeight: 1.5 }}>
            Connect your UISqueezy account to load projects, permissions, credits, and plan limits.
          </div>
        </div>

        {authMessage && (
          <div style={{ background: '#eef2ff', border: '1px solid #c7d2fe', borderRadius: 8, padding: '8px 12px', fontSize: 11, color: '#4338ca' }}>
            {authMessage}
          </div>
        )}

        <div style={{ flex: 1 }} />

        <button
          onClick={onSignIn}
          style={{
            width: '100%', padding: '11px',
            background: '#6C63FF',
            color: '#fff',
            border: 'none',
            borderRadius: 8,
            fontSize: 12,
            fontWeight: 600,
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          Sign in to UISqueezy
        </button>

        {(config.apiKey || config.projectId) && (
          <button
            onClick={onDisconnect}
            style={{
              width: '100%', padding: '9px',
              background: 'transparent',
              color: '#dc2626',
              border: '1px solid #fecaca',
              borderRadius: 8,
              fontSize: 12,
              fontWeight: 500,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            Clear legacy credentials
          </button>
        )}
      </div>
    )
  }

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14, height: '100%', overflowY: 'auto' }}>
      <div style={{ fontSize: 11, fontWeight: 600, color: '#374151', marginBottom: -6 }}>Connection</div>

      <div style={{ background: '#f9fafb', border: '1px solid #f3f4f6', borderRadius: 8, padding: 14 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: '#111827', marginBottom: 4 }}>
          {config.session?.user.name || config.session?.user.email}
        </div>
        <div style={{ fontSize: 11, color: '#6b7280' }}>{config.session?.user.email}</div>
      </div>

      <div>
        <label style={{ display: 'block', fontSize: 11, fontWeight: 500, color: '#6b7280', marginBottom: 6 }}>
          Saved Projects
        </label>

        {config.availableProjects.length === 0 && (
          <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '8px 12px', fontSize: 11, color: '#dc2626' }}>
            No accessible project found for this account.
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {config.availableProjects.map(project => {
            const active = project.id === config.projectId

            return (
              <div key={project.id} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button
                  onClick={() => selectProject(project.id)}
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
                    {project.name}
                  </span>
                  <span style={{ fontSize: 10, color: active ? '#818cf8' : '#9ca3af', flexShrink: 0 }}>
                    {project.id.slice(0, 8)}
                  </span>
                </button>
                <button
                  title="Remove project"
                  onClick={() => onRemoveProject(project.id)}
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

      {activeProject && config.capabilities && (
        <div style={{ background: '#f9fafb', borderRadius: 8, padding: 12, border: '1px solid #f3f4f6' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#374151', marginBottom: 8 }}>Project access</div>
          <div style={{ display: 'grid', gridTemplateColumns: showCredits ? '1fr 1fr 1fr' : '1fr 1fr', gap: 8 }}>
            {[
              { label: 'Role', value: config.capabilities.role || 'None' },
              { label: 'Plan', value: config.capabilities.planType },
              ...(showCredits ? [{ label: 'Credits', value: String(config.capabilities.credits.balance) }] : []),
            ].map(item => (
              <div key={item.label}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#111827' }}>{item.value}</div>
                <div style={{ fontSize: 10, color: '#9ca3af', marginTop: 2 }}>{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ flex: 1 }} />

      <button
        onClick={() => onSaveAndSync(config)}
        disabled={!config.projectId || config.capabilities?.actions.syncToFigma.allowed === false}
        style={{
          width: '100%', padding: '11px',
          background: config.projectId && config.capabilities?.actions.syncToFigma.allowed !== false ? '#6C63FF' : '#e5e7eb',
          color: config.projectId && config.capabilities?.actions.syncToFigma.allowed !== false ? '#fff' : '#9ca3af',
          border: 'none',
          borderRadius: 8,
          fontSize: 12,
          fontWeight: 600,
          cursor: config.projectId && config.capabilities?.actions.syncToFigma.allowed !== false ? 'pointer' : 'not-allowed',
          fontFamily: 'inherit',
        }}
      >
        Save & Sync
      </button>

      <button
        onClick={onLogout}
        style={{
          width: '100%', padding: '9px',
          background: 'transparent',
          color: '#dc2626',
          border: '1px solid #fecaca',
          borderRadius: 8,
          fontSize: 12,
          fontWeight: 500,
          cursor: 'pointer',
          fontFamily: 'inherit',
        }}
      >
        Sign out
      </button>
    </div>
  )
}
