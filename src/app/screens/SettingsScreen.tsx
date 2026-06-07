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
        <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--ink-2)', marginBottom: -6 }}>Connection</div>

        <div style={{ background: 'var(--paper-2)', border: '1px solid var(--paper-3)', borderRadius: 8, padding: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink)', marginBottom: 6 }}>Sign in to UISqueezy</div>
          <div style={{ fontSize: 11, color: 'var(--mid)', lineHeight: 1.5 }}>
            Connect your UISqueezy account to load projects, permissions, credits, and plan limits.
          </div>
        </div>

        {authMessage && (
          <div style={{ background: 'var(--accent-2)', border: '1px solid var(--line-2)', borderRadius: 8, padding: '8px 12px', fontSize: 11, color: 'var(--moss)' }}>
            {authMessage}
          </div>
        )}

        <div style={{ flex: 1 }} />

        <button
          onClick={onSignIn}
          style={{
            width: '100%', padding: '11px',
            background: 'var(--primary)',
            color: 'var(--on-primary)',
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
              color: 'var(--accent)',
              border: '1px solid var(--accent-2)',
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
      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--ink-2)', marginBottom: -6 }}>Connection</div>

      <div style={{ background: 'var(--paper-2)', border: '1px solid var(--paper-3)', borderRadius: 8, padding: 14 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink)', marginBottom: 4 }}>
          {config.session?.user.name || config.session?.user.email}
        </div>
        <div style={{ fontSize: 11, color: 'var(--mid)' }}>{config.session?.user.email}</div>
      </div>

      <div>
        <label style={{ display: 'block', fontSize: 11, fontWeight: 500, color: 'var(--mid)', marginBottom: 6 }}>
          Saved Projects
        </label>

        {config.availableProjects.length === 0 && (
          <div style={{ background: 'var(--accent-2)', border: '1px solid var(--accent-2)', borderRadius: 8, padding: '8px 12px', fontSize: 11, color: 'var(--accent)' }}>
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
                    border: `1px solid ${active ? 'var(--line-2)' : 'var(--line)'}`,
                    borderRadius: 8,
                    background: active ? 'var(--accent-2)' : 'var(--bg)',
                    color: active ? 'var(--accent)' : 'var(--ink-2)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '0 10px',
                    fontFamily: 'inherit',
                  }}
                >
                  <span style={{ width: 8, height: 8, borderRadius: 8, background: active ? 'var(--accent)' : 'var(--line-2)', flexShrink: 0 }} />
                  <span style={{ minWidth: 0, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 11, fontWeight: 700, textAlign: 'left' }}>
                    {project.name}
                  </span>
                  <span style={{ fontSize: 10, color: active ? 'var(--soft)' : 'var(--soft)', flexShrink: 0 }}>
                    {project.id.slice(0, 8)}
                  </span>
                </button>
                <button
                  title="Remove project"
                  onClick={() => onRemoveProject(project.id)}
                  style={{
                    width: 30,
                    height: 30,
                    border: '1px solid var(--accent-2)',
                    borderRadius: 8,
                    background: 'var(--bg)',
                    color: 'var(--accent)',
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
        <div style={{ background: 'var(--paper-2)', borderRadius: 8, padding: 12, border: '1px solid var(--paper-3)' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--ink-2)', marginBottom: 8 }}>Project access</div>
          <div style={{ display: 'grid', gridTemplateColumns: showCredits ? '1fr 1fr 1fr' : '1fr 1fr', gap: 8 }}>
            {[
              { label: 'Role', value: config.capabilities.role || 'None' },
              { label: 'Plan', value: config.capabilities.planType },
              ...(showCredits ? [{ label: 'Credits', value: String(config.capabilities.credits.balance) }] : []),
            ].map(item => (
              <div key={item.label}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--ink)' }}>{item.value}</div>
                <div style={{ fontSize: 10, color: 'var(--soft)', marginTop: 2 }}>{item.label}</div>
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
          background: config.projectId && config.capabilities?.actions.syncToFigma.allowed !== false ? 'var(--primary)' : 'var(--line)',
          color: config.projectId && config.capabilities?.actions.syncToFigma.allowed !== false ? 'var(--on-primary)' : 'var(--soft)',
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
          color: 'var(--accent)',
          border: '1px solid var(--accent-2)',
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
