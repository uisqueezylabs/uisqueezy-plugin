/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it } from 'vitest'
import { DeveloperHandoff } from '@/shared'
import type { IExportOptions } from '@/types'

const PROD = 'https://uisqueezy-api-production.up.railway.app'
const options = (patch: Partial<IExportOptions> = {}): IExportOptions => ({
  format: 'css',
  modes: null,
  resetDefaults: false,
  packageName: '',
  ...patch,
})
const build = (patch: Partial<IExportOptions> = {}, extra: { apiUrl?: string; hasModes?: boolean } = {}) =>
  DeveloperHandoff.build({
    apiUrl: extra.apiUrl ?? PROD,
    productionApiUrl: PROD,
    webUrl: 'https://www.uisqueezy.com/',
    projectId: 'p-1',
    projectName: 'Acme Web',
    options: options(patch),
    hasModes: extra.hasModes ?? false,
  })

describe('DeveloperHandoff', () => {
  it('writes a CLI config with the default path and no apiUrl in production', () => {
    const handoff = build()
    expect(JSON.parse(handoff.cli.config)).toEqual({
      $schema: 'https://unpkg.com/@uisqueezy/config@1/schema.json',
      projectId: 'p-1',
      outputs: [{ format: 'css', path: 'src/styles/acme-web.css' }],
    })
    expect(handoff.cli.supported).toBe(true)
    expect(handoff.cli.gaps).toEqual([])
  })

  it('keeps a staging or local API in the config', () => {
    expect(JSON.parse(build({}, { apiUrl: 'http://localhost:3000' }).cli.config).apiUrl).toBe('http://localhost:3000')
  })

  it('carries modes, tailwind reset, js types and a custom kotlin package', () => {
    expect(
      DeveloperHandoff.outputs({
        options: options({ format: 'tailwind', resetDefaults: true, modes: ['theme/dark'] }),
        projectName: 'Acme',
        hasModes: true,
      }),
    ).toEqual([
      {
        format: 'tailwind',
        path: 'src/styles/acme.tailwind.css',
        modes: ['theme/dark'],
        options: { resetDefaults: true },
      },
    ])
    expect(
      DeveloperHandoff.outputs({ options: options({ format: 'js' }), projectName: 'Acme', hasModes: false })[0]
        ?.options,
    ).toEqual({ types: true })
    expect(
      DeveloperHandoff.outputs({
        options: options({ format: 'kotlin', packageName: 'com.acme.tokens' }),
        projectName: 'acme web',
        hasModes: false,
      }),
    ).toEqual([
      {
        format: 'kotlin',
        path: 'app/src/main/java/design/tokens/AcmeWebTokens.kt',
        options: { packageName: 'com.acme.tokens' },
      },
    ])
    expect(
      DeveloperHandoff.outputs({
        options: options({ format: 'kotlin', packageName: 'design.tokens' }),
        projectName: 'a',
        hasModes: false,
      })[0]?.options,
    ).toBeUndefined()
  })

  it('adds the resolver file to DTCG when the project has modes', () => {
    const outputs = DeveloperHandoff.outputs({
      options: options({ format: 'dtcg' }),
      projectName: 'Acme',
      hasModes: true,
    })
    expect(outputs.map((output) => output.format)).toEqual(['dtcg', 'resolver'])
  })

  it('reports LESS as unsupported by the CLI and lists settings it cannot carry', () => {
    expect(build({ format: 'less' }).cli.supported).toBe(false)
    expect(build({ colorFormat: 'oklch', prefix: 'ds', collections: ['c1'], aliases: 'resolve' }).cli.gaps).toEqual([
      'colorFormat',
      'prefix',
      'collections',
      'aliases',
    ])
  })

  it('builds the export API address, curl and MCP snippets from the API origin', () => {
    const handoff = build({ format: 'scss', colorFormat: 'hex' })
    expect(handoff.api.url).toBe(`${PROD}/api/v1/ui/variables/p-1/export?format=scss&colorFormat=hex`)
    expect(handoff.api.curl).toContain('Authorization: Bearer $UISQUEEZY_TOKEN')
    expect(handoff.mcp.url).toBe(`${PROD}/mcp`)
    expect(JSON.parse(handoff.mcp.snippets.cursor).mcpServers.uisqueezy.url).toBe(`${PROD}/mcp`)
    expect(handoff.mcp.snippets.codex).toContain('bearer_token_env_var = "UISQUEEZY_MCP_KEY"')
  })

  it('links the token pages of the web app', () => {
    expect(build().pages).toEqual({
      cli: 'https://www.uisqueezy.com/p/acme-web/p-1/integrations/cli',
      mcp: 'https://www.uisqueezy.com/p/acme-web/p-1/integrations/mcp',
    })
  })
})
