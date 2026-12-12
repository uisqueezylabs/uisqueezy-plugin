/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** @vitest-environment happy-dom */

import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { stubPluginBridge } from '@tests/helpers/fake-plugin-ui'
import { createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { I18nProvider } from '@/i18n'
import { AppRouter } from '@/routes/app-router'
import { TooltipProvider } from '@/ui'

function renderApp() {
  const posted = stubPluginBridge()
  vi.spyOn(console, 'log').mockImplementation(() => undefined)
  render(createElement(I18nProvider, null, createElement(TooltipProvider, null, createElement(AppRouter))))
  return { posted }
}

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
})
