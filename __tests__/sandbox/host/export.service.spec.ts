/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { HostContext } from '@sandbox/host/host.context'
import { ExportService } from '@sandbox/host/services/export.service'
import { describe, expect, it, vi } from 'vitest'

vi.mock('@sandbox/host/messengers', () => ({ uiMessenger: { send: vi.fn() } }))

function context(text = ':root {}', warnings: string | null = null, hasModes = 'false') {
  const request = vi.fn(async () => ({ axes: [{ key: 'theme', name: 'Theme', modes: [] }] }))
  const requestText = vi.fn(async () => ({
    text,
    header: (name: string) =>
      name === 'X-UISqueezy-Export-Warnings' ? warnings : name === 'X-UISqueezy-Has-Modes' ? hasModes : null,
  }))
  const ctx = { api: { request, requestText }, storedConfig: { session: {} } } as unknown as HostContext
  return { ctx, request, requestText }
}

describe('ExportService', () => {
  it('reads mode axes from the modes endpoint', async () => {
    const { ctx, request } = context()
    await expect(new ExportService(ctx).fetchModes('p 1')).resolves.toEqual([
      { key: 'theme', name: 'Theme', modes: [] },
    ])
    expect(request).toHaveBeenCalledWith('/ui/variables/p%201/modes')
  })

  it('exports the file with the warning count', async () => {
    const { ctx, requestText } = context('{"color":{}}', '3')
    const result = await new ExportService(ctx).export('p1', {
      format: 'dtcg',
      modes: null,
      resetDefaults: false,
      packageName: '',
    })
    expect(requestText).toHaveBeenCalledWith('/ui/variables/p1/export?format=dtcg')
    expect(result).toEqual({ format: 'dtcg', content: '{"color":{}}', warnings: 3, hasModes: false })
  })

  it('counts no warnings when the header is missing', async () => {
    const { ctx } = context(':root {}', null)
    const result = await new ExportService(ctx).export('p1', {
      format: 'css',
      modes: null,
      resetDefaults: false,
      packageName: '',
    })
    expect(result.warnings).toBe(0)
  })

  it('fetches the resolver for DTCG with modes and the typings for JavaScript', async () => {
    const { ctx, requestText } = context('{}', null, 'true')
    const dtcg = await new ExportService(ctx).export('p1', {
      format: 'dtcg',
      modes: null,
      resetDefaults: false,
      packageName: '',
    })
    expect(requestText).toHaveBeenCalledWith('/ui/variables/p1/export?format=resolver')
    expect(dtcg).toMatchObject({ hasModes: true, resolver: '{}' })
    const js = await new ExportService(ctx).export('p1', {
      format: 'js',
      modes: null,
      resetDefaults: false,
      packageName: '',
    })
    expect(requestText).toHaveBeenCalledWith('/ui/variables/p1/export?format=dts')
    expect(js.typings).toBe('{}')
  })

  it('exports the picked formats in the web app order', async () => {
    const { ctx, requestText } = context(':root {}')
    const results = await new ExportService(ctx).exportBundle(
      'p1',
      { format: 'css', modes: null, resetDefaults: false, packageName: '' },
      ['kotlin', 'css'],
    )
    expect(results.map((item) => item.format)).toEqual(['css', 'kotlin'])
    expect(requestText).toHaveBeenCalledWith('/ui/variables/p1/export?format=kotlin')
  })
})
