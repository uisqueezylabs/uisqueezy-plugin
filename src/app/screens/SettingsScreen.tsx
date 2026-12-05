import React from 'react'
import type { Config } from '../types'
import { Logo } from '../components/Icons'
import { gateAction } from '../plugin/permissions'

interface SettingsScreenProps {
  config: Config
  onSave: (c: Config) => void
  onSaveAndSync: (c: Config) => void
  onSelectProject: (projectId: string) => void
  onSelectOrganization: (organizationId: string) => void
  onRemoveProject: (projectId: string) => void
  onSignIn: () => void
  onLogout: () => void
  authMessage: string | null
  authError?: string | null
  signInNotice?: string | null
}

export function SettingsScreen({
  config,
  onSave,
  onSaveAndSync,
  onSelectProject,
  onSelectOrganization,
  onRemoveProject,
  onSignIn,
  onLogout,
  authMessage,
  authError,
  signInNotice,
}: SettingsScreenProps) {
  const isSignedIn = !!config.session
  const activeProject = config.availableProjects.find(project => project.id === config.projectId)
  const caps = config.capabilities
  const showCredits = caps?.planType === 'FREE' && !caps.isTrialActive
  const syncGate = gateAction(caps, 'syncToFigma')
  // Viewers can still switch projects; the footer button then only saves.
  const canSync = !!config.projectId && syncGate.allowed
  const saveOnly = syncGate.reason === 'read_only'
  const user = config.session?.user
  // A picker only when there is a choice; the list comes from GET /organizations.
  const organizations = config.organizations ?? []
  const organizationId = config.organizationId || user?.organizationId || ''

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

  const sectionLabel: React.CSSProperties = {
    padding: '8px 16px', borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)',
    background: 'var(--bg-muted)', fontSize: 10.5, fontWeight: 600, color: 'var(--mid)',
  }

  if (!isSignedIn) {
    return (
      <div className="uq-dots" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: 'var(--bg-muted)' }}>
        <div style={{ width: '100%', maxWidth: 340, background: 'var(--bg)', border: '1px solid var(--line)', borderRadius: 12, padding: 24, textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}><Logo size={36} /></div>
          <div style={{ marginTop: 14, fontSize: 15, fontWeight: 700, letterSpacing: '-0.01em', color: 'var(--ink)' }}>Sign in to UISqueezy</div>
          <div style={{ marginTop: 6, fontSize: 11.5, lineHeight: 1.55, color: 'var(--mid)' }}>
            Connect your account to load projects, permissions, credits and plan limits.
          </div>
          {authMessage
            ? <div className="uq-notice" style={{ marginTop: 14, justifyContent: 'center' }}>{authMessage}</div>
            : authError ? <div className="uq-notice uq-notice-error" style={{ marginTop: 14, textAlign: 'left' }}><span>{authError}</span></div>
            : signInNotice && <div className="uq-notice" style={{ marginTop: 14, textAlign: 'left' }}><span>{signInNotice}</span></div>}
          <button className="uq-btn uq-btn-primary" style={{ marginTop: 16, width: '100%' }} onClick={onSignIn}>Sign in to UISqueezy</button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
        {/* Hesap */}
        <div style={{ ...sectionLabel, borderTop: 'none' }}>Account</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px' }}>
          <span style={{ width: 32, height: 32, borderRadius: 999, flexShrink: 0, background: 'var(--primary)', color: 'var(--on-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700 }}>
            {(user?.name || user?.email || '?').charAt(0).toUpperCase()}
          </span>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name || user?.email}</div>
            {user?.name && <div style={{ fontSize: 11, color: 'var(--mid)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</div>}
          </div>
          <button className="uq-btn uq-btn-outline" style={{ height: 30 }} onClick={onLogout}>Sign out</button>
        </div>

        {/* Organizasyon: yalnızca birden fazla üyelik varsa */}
        {organizations.length > 1 && (
          <>
            <div style={sectionLabel}>Organization</div>
            <div style={{ padding: '10px 16px' }}>
              <select
                aria-label="Organization"
                value={organizations.some(org => org.id === organizationId) ? organizationId : ''}
                onChange={event => onSelectOrganization(event.target.value)}
                style={{
                  width: '100%', height: 36, padding: '0 10px', borderRadius: 8, fontSize: 12,
                  border: '1px solid var(--line)', background: 'var(--bg)', color: 'var(--ink)', cursor: 'pointer',
                }}
              >
                {!organizations.some(org => org.id === organizationId) && <option value="" disabled>Select an organization</option>}
                {organizations.map(org => <option key={org.id} value={org.id}>{org.name}</option>)}
              </select>
              <div style={{ marginTop: 6, fontSize: 10.5, lineHeight: 1.5, color: 'var(--mid)' }}>
                Projects below are from this organization. Switching does not sign you out.
              </div>
            </div>
          </>
        )}

        {/* Projeler */}
        <div style={sectionLabel}>Project</div>
        {config.availableProjects.length === 0 ? (
          <div style={{ padding: '12px 16px' }}>
            <div className="uq-notice">No project you can access was found for this account.</div>
          </div>
        ) : (
          <div role="radiogroup" aria-label="Project" style={{ padding: '10px 16px', display: 'flex', flexDirection: 'column', gap: 6 }}>
            {config.availableProjects.map(project => {
              const active = project.id === config.projectId
              return (
                <div key={project.id} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button
                    role="radio"
                    aria-checked={active}
                    onClick={() => selectProject(project.id)}
                    style={{
                      flex: 1, minWidth: 0, height: 36, padding: '0 10px', display: 'flex', alignItems: 'center', gap: 10,
                      borderRadius: 8, cursor: 'pointer', background: 'var(--bg)', color: 'var(--ink)', textAlign: 'left',
                      border: active ? '1.5px solid var(--primary)' : '1px solid var(--line)',
                    }}
                  >
                    <span aria-hidden="true" style={{
                      width: 14, height: 14, borderRadius: 999, flexShrink: 0,
                      boxShadow: active ? 'inset 0 0 0 1px var(--primary), inset 0 0 0 3.5px var(--bg), inset 0 0 0 10px var(--primary)' : 'inset 0 0 0 1px var(--line-2)',
                    }} />
                    <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 12, fontWeight: active ? 700 : 500 }}>{project.name}</span>
                    <span style={{ fontSize: 10, color: 'var(--soft)', fontFamily: 'var(--font-mono)', flexShrink: 0 }}>{project.id.slice(0, 8)}</span>
                  </button>
                  <button
                    title="Remove from this file"
                    aria-label={`Remove ${project.name}`}
                    onClick={() => onRemoveProject(project.id)}
                    className="uq-btn uq-btn-outline"
                    style={{ width: 36, height: 36, padding: 0, color: 'var(--mid)' }}
                  >
                    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                    </svg>
                  </button>
                </div>
              )
            })}
          </div>
        )}

        {/* Erişim */}
        {activeProject && caps && (
          <>
            <div style={sectionLabel}>Access</div>
            <dl>
              {[
                { label: 'Role', value: caps.role ? caps.role.charAt(0) + caps.role.slice(1).toLowerCase() : 'None' },
                { label: 'Plan', value: caps.isTrialActive ? `${caps.planType.charAt(0) + caps.planType.slice(1).toLowerCase()} trial` : caps.planType.charAt(0) + caps.planType.slice(1).toLowerCase() },
                ...(showCredits ? [{ label: 'Credits left today', value: String(caps.credits.balance) }] : []),
              ].map((item, i) => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '9px 16px', borderTop: i ? '1px solid var(--line)' : 'none' }}>
                  <dt style={{ fontSize: 11.5, color: 'var(--mid)' }}>{item.label}</dt>
                  <dd style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--ink)', fontVariantNumeric: 'tabular-nums' }}>{item.value}</dd>
                </div>
              ))}
            </dl>
          </>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '10px 16px', borderTop: '1px solid var(--line)', flexShrink: 0 }}>
        {saveOnly ? (
          <button className="uq-btn uq-btn-primary" onClick={() => onSave(config)} disabled={!config.projectId} title={syncGate.message ?? undefined}>Save</button>
        ) : (
          <button className="uq-btn uq-btn-primary" onClick={() => onSaveAndSync(config)} disabled={!canSync} title={syncGate.message ?? undefined}>Save &amp; sync</button>
        )}
      </div>
    </div>
  )
}
