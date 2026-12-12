/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** @vitest-environment happy-dom */

import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { session } from '@tests/helpers/fake-api'
import { capabilities, sendToUI, stubPluginBridge } from '@tests/helpers/fake-plugin-ui'
import { createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { I18nProvider } from '@/i18n'
import { AppRouter } from '@/routes/app-router'
import { RoutePaths } from '@/routes/route-paths'
import { TooltipProvider } from '@/ui'

function renderApp(initialPath?: string) {
  const posted = stubPluginBridge()
  vi.spyOn(console, 'log').mockImplementation(() => undefined)
  render(
    createElement(I18nProvider, null, createElement(TooltipProvider, null, createElement(AppRouter, { initialPath }))),
  )
  return { posted }
}

const selectedTab = () => screen.getByRole('tab', { selected: true }).textContent

/** The header title: the last part of the header's breadcrumb. */
const title = () => document.querySelector('[style*="height: 44px"] span > span:last-child')?.textContent

describe('AppRouter', () => {
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('starts on Overview and moves between screens from the sidebar', () => {
    renderApp()
    expect(title()).toBe('Overview')

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Export' }))
    })
    expect(title()).toBe('Export')

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Settings' }))
    })
    expect(title()).toBe('Settings')
  })

  it('sends the export result page back to the options when nothing was generated', () => {
    renderApp(RoutePaths.EXPORT_RESULT)
    expect(title()).toBe('Export')
    expect(screen.queryByTitle('Back to format and settings')).toBeNull()
  })

  it('opens the result page on generate and goes back to the options', () => {
    renderApp(RoutePaths.EXPORT)
    act(() => {
      sendToUI({
        type: 'auth-success',
        session: session(),
        projects: [{ id: 'p1', name: 'Project p1' }],
        activeProjectId: 'p1',
        capabilities: capabilities('p1'),
      })
    })
    act(() => {
      sendToUI({ type: 'export-modes-success', projectId: 'p1', axes: [], bundleFormats: null })
    })
    act(() => {
      fireEvent.click(screen.getByRole('button', { name: /^Generate/ }))
    })
    const back = screen.getByTitle('Back to format and settings')

    act(() => {
      fireEvent.click(back)
    })
    expect(screen.queryByTitle('Back to format and settings')).toBeNull()
    expect(screen.getByRole('button', { name: /^Generate/ })).toBeTruthy()
  })

  it('opens Dev Mode on Inspect and moves between its tabs', () => {
    const { posted } = renderApp()
    act(() => {
      sendToUI({ type: 'init', projectId: '', session: null, editor: 'dev' })
    })
    expect(selectedTab()).toBe('Inspect')
    expect(screen.getByText('Select a layer')).toBeTruthy()

    const namesAsked = () => posted.filter((msg) => (msg as { type?: string }).type === 'fetch-dev-names').length
    const before = namesAsked()
    act(() => {
      fireEvent.click(screen.getByRole('tab', { name: 'Tokens' }))
    })
    expect(selectedTab()).toBe('Tokens')
    expect(namesAsked()).toBe(before + 1)
  })

  it('sends a Dev Mode path to Overview in the Figma editor', () => {
    renderApp(RoutePaths.DEV_TOKENS)
    expect(title()).toBe('Overview')
  })
})
