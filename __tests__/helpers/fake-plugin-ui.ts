// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import { act } from '@testing-library/react'
import { vi } from 'vitest'
import type { IConfig, IPluginCapabilities, PluginMessage, UIMessage } from '@/app/types'
import { EMPTY_CONFIG } from '@/app/utils/project-config'
import { session } from '@tests/helpers/fake-api'

/** Replaces `parent` so messages from the UI are recorded instead of dispatched back to the test window. */
export function stubPluginBridge(): PluginMessage[] {
  const posted: PluginMessage[] = []
  vi.stubGlobal('parent', {
    postMessage: (data: { pluginMessage: PluginMessage }) => posted.push(data.pluginMessage),
  })
  return posted
}

export function sendToUI(message: UIMessage): void {
  act(() => {
    window.dispatchEvent(new MessageEvent('message', { data: { pluginMessage: message } }))
  })
}

export function capabilities(
  projectId = 'p1',
  actions: Partial<IPluginCapabilities['actions']> = {},
): IPluginCapabilities {
  const allowed = { allowed: true, reason: null }
  return {
    projectId,
    role: 'EDITOR',
    planType: 'FREE',
    isTrialActive: false,
    credits: { balance: 50, resetAt: null },
    actions: {
      readTokens: allowed,
      syncToFigma: allowed,
      pullFromFigma: allowed,
      tokenCreate: allowed,
      tokenUpdate: allowed,
      tokenDelete: allowed,
      ...actions,
    },
  }
}

export function signedInConfig(overrides: Partial<IConfig> = {}): IConfig {
  return {
    ...EMPTY_CONFIG,
    session: session(),
    projectId: 'p1',
    projectName: 'Project p1',
    activeProjectId: 'p1',
    projects: [{ projectId: 'p1', projectName: 'Project p1' }],
    availableProjects: [{ id: 'p1', name: 'Project p1' }],
    capabilities: capabilities('p1'),
    ...overrides,
  }
}
