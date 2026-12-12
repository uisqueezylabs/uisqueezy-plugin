/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { CollectionsIcon, ExportIcon, HomeIcon, Logo, SettingsIcon, VariablesIcon } from '@/components/icons'
import { NavItem } from '@/components/nav-item'
import { useI18n } from '@/i18n'
import type { Screen } from '@/types'

interface IAppSidebarProps {
  screen: Screen
  tokenCount: number
  collectionsCount: number
  onNavigate: (screen: Screen) => void
}

export function AppSidebar({ screen, tokenCount, collectionsCount, onNavigate }: IAppSidebarProps) {
  const { t } = useI18n()
  return (
    <div
      style={{
        width: 60,
        flexShrink: 0,
        borderRight: '1px solid var(--line)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        paddingTop: 12,
        background: 'var(--bg-muted)',
      }}
    >
      <div style={{ marginBottom: 14, padding: '4px 0' }}>
        <Logo />
      </div>
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
        <NavItem
          icon={<HomeIcon active={screen === 'home'} />}
          label={t('nav.home')}
          active={screen === 'home'}
          onClick={() => onNavigate('home')}
        />
        <NavItem
          icon={<VariablesIcon active={screen === 'variables'} />}
          label={t('nav.tokens')}
          active={screen === 'variables'}
          onClick={() => onNavigate('variables')}
          badge={tokenCount || undefined}
        />
        <NavItem
          icon={<CollectionsIcon active={screen === 'collections'} />}
          label={t('nav.collections')}
          active={screen === 'collections'}
          onClick={() => onNavigate('collections')}
          badge={collectionsCount || undefined}
        />
        <NavItem
          icon={<ExportIcon active={screen === 'export'} />}
          label={t('nav.export')}
          active={screen === 'export'}
          onClick={() => onNavigate('export')}
        />
      </div>
      <div style={{ flex: 1 }} />
      <NavItem
        icon={<SettingsIcon active={screen === 'settings'} />}
        label={t('nav.settings')}
        active={screen === 'settings'}
        onClick={() => onNavigate('settings')}
      />
      <div style={{ height: 8 }} />
    </div>
  )
}
