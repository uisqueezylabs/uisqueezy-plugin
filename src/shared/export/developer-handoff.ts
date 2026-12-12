/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { ExportFormats } from '@/shared/export/export-formats'
import type { ExportFormatId, IExportOptions } from '@/types'

/** API address the published CLI uses when the config has no `apiUrl`. */
export const CLI_DEFAULT_API_URL = 'https://api.uisqueezy.com'
/** Environment variables the CLI and the web app's MCP setup read. */
export const CLI_TOKEN_ENV = 'UISQUEEZY_TOKEN'
export const MCP_KEY_ENV = 'UISQUEEZY_MCP_KEY'

export type HandoffMcpClient = 'claude' | 'cursor' | 'vscode' | 'codex'
/** Output settings the CLI config cannot carry yet: the CLI writes UISqueezy's default for them. */
export type HandoffCliGap = 'colorFormat' | 'prefix' | 'collections' | 'aliases'

export interface IHandoffInput {
  /** Plugin API origin, e.g. `https://uisqueezy-api-production.up.railway.app`. */
  apiUrl: string
  /** Web app origin, e.g. `https://www.uisqueezy.com`. */
  webUrl: string
  projectId: string
  projectName: string
  options: IExportOptions
  /** The project has modes: DTCG then also writes the resolver file. */
  hasModes: boolean
  /** The plugin's production API: the CLI reaches the same server through its default address. */
  productionApiUrl: string
}

export interface IHandoffCliOutput {
  format: string
  path: string
  modes?: string[]
  options?: { resetDefaults?: boolean; types?: boolean; packageName?: string }
}

export interface IHandoff {
  cli: {
    /** False when the CLI has no such format (LESS): use the API instead. */
    supported: boolean
    config: string
    install: string
    env: string
    envPowerShell: string
    pull: string
    check: string
    gaps: HandoffCliGap[]
  }
  mcp: {
    url: string
    env: string
    snippets: Record<HandoffMcpClient, string>
    files: Record<HandoffMcpClient, string | null>
  }
  api: { url: string; curl: string }
  /** Web app pages where the person creates the tokens. */
  pages: { cli: string; mcp: string }
}

/** CLI formats (`@uisqueezy/config`), keyed by the plugin's format. */
const CLI_FORMATS: Partial<Record<ExportFormatId, string>> = {
  css: 'css',
  scss: 'scss',
  tailwind: 'tailwind',
  ts: 'ts',
  js: 'js',
  dtcg: 'dtcg',
  swift: 'swift',
  kotlin: 'kotlin',
}

const DEFAULT_PACKAGE = 'design.tokens'
const trimSlash = (url: string) => url.replace(/\/+$/, '')

/** Same rules as the CLI (`formats.ts`), so the paths match what `uisqueezy init` would write. */
function kebab(name: string): string {
  return (
    name
      .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
      .replace(/[^A-Za-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .toLowerCase() || 'tokens'
  )
}

function pascal(name: string): string {
  const words = name.split(/[^A-Za-z0-9]+/).filter(Boolean)
  const result = words.map((word) => (word[0] ?? '').toUpperCase() + word.slice(1).toLowerCase()).join('')
  return !result || /^\d/.test(result) ? `Design${result}` : result
}

const CLI_PATHS: Record<string, (name: string) => string> = {
  css: (name) => `src/styles/${kebab(name)}.css`,
  scss: (name) => `src/styles/_${kebab(name)}.scss`,
  tailwind: (name) => `src/styles/${kebab(name)}.tailwind.css`,
  ts: (name) => `src/tokens/${kebab(name)}.tokens.ts`,
  js: (name) => `src/tokens/${kebab(name)}.tokens.js`,
  dtcg: (name) => `tokens/${kebab(name)}.tokens.json`,
  resolver: (name) => `tokens/${kebab(name)}.resolver.json`,
  swift: (name) => `Sources/DesignTokens/${pascal(name)}Tokens.swift`,
  kotlin: (name) => `app/src/main/java/design/tokens/${pascal(name)}Tokens.kt`,
}

/** What a developer needs to pull these tokens outside Figma: CLI config, MCP setup and the export API. */
export class DeveloperHandoff {
  static build(input: IHandoffInput): IHandoff {
    const apiUrl = trimSlash(input.apiUrl)
    const webUrl = trimSlash(input.webUrl)
    const projectPath = `${webUrl}/p/${input.projectName.toLowerCase().replace(/\s+/g, '-')}/${input.projectId}`
    const exportUrl = `${apiUrl}/api/v1${ExportFormats.path(input.projectId, input.options)}`
    const mcpUrl = `${apiUrl}/mcp`

    return {
      cli: DeveloperHandoff.cli(input, apiUrl),
      mcp: {
        url: mcpUrl,
        env: `export ${MCP_KEY_ENV}=uisq_mcp_…`,
        snippets: DeveloperHandoff.mcpSnippets(mcpUrl),
        files: { claude: null, cursor: '.cursor/mcp.json', vscode: '.vscode/mcp.json', codex: '~/.codex/config.toml' },
      },
      api: {
        url: exportUrl,
        curl: `curl -H "Authorization: Bearer $${CLI_TOKEN_ENV}" \\\n  "${exportUrl}"`,
      },
      pages: { cli: `${projectPath}/integrations/cli`, mcp: `${projectPath}/integrations/mcp` },
    }
  }

  /** The CLI outputs for the chosen format and settings. */
  static outputs(input: Pick<IHandoffInput, 'options' | 'projectName' | 'hasModes'>): IHandoffCliOutput[] {
    const { options, projectName } = input
    const format = CLI_FORMATS[options.format]
    if (!format) return []
    const output: IHandoffCliOutput = { format, path: (CLI_PATHS[format] as (name: string) => string)(projectName) }
    if (ExportFormats.of(options.format).supportsModes && options.modes?.length) output.modes = [...options.modes]
    if (format === 'tailwind' && options.resetDefaults) output.options = { resetDefaults: true }
    if (format === 'js') output.options = { types: true }
    const packageName = options.packageName.trim()
    if (
      format === 'kotlin' &&
      packageName &&
      packageName !== DEFAULT_PACKAGE &&
      ExportFormats.isPackageName(packageName)
    ) {
      output.options = { packageName }
    }
    const outputs = [output]
    if (format === 'dtcg' && input.hasModes)
      outputs.push({ format: 'resolver', path: (CLI_PATHS.resolver as (name: string) => string)(projectName) })
    return outputs
  }

  /** Settings of this export the CLI config cannot express. */
  static gaps(options: IExportOptions): HandoffCliGap[] {
    const gaps: HandoffCliGap[] = []
    if (options.colorFormat && ExportFormats.supportsColorFormat(options.format)) gaps.push('colorFormat')
    if ((options.prefix ?? '').trim() && ExportFormats.supportsPrefix(options.format)) gaps.push('prefix')
    if (options.collections?.length) gaps.push('collections')
    if (options.aliases === 'resolve') gaps.push('aliases')
    return gaps
  }

  private static cli(input: IHandoffInput, apiUrl: string): IHandoff['cli'] {
    const outputs = DeveloperHandoff.outputs(input)
    const config: Record<string, unknown> = {
      $schema: 'https://unpkg.com/@uisqueezy/config@1/schema.json',
      projectId: input.projectId,
    }
    if (apiUrl !== trimSlash(input.productionApiUrl) && apiUrl !== CLI_DEFAULT_API_URL) config.apiUrl = apiUrl
    config.outputs = outputs
    return {
      supported: outputs.length > 0,
      config: JSON.stringify(config, null, 2),
      install: 'npm install --save-dev @uisqueezy/cli',
      env: `export ${CLI_TOKEN_ENV}=uisq_pat_…`,
      envPowerShell: `$env:${CLI_TOKEN_ENV} = "uisq_pat_…"`,
      pull: 'npx uisqueezy pull',
      check: 'npx uisqueezy pull --check',
      gaps: DeveloperHandoff.gaps(input.options),
    }
  }

  /** Same snippets as the web app's MCP setup (project settings → MCP). */
  private static mcpSnippets(url: string): Record<HandoffMcpClient, string> {
    return {
      claude: `claude mcp add --transport http uisqueezy ${url} \\\n  --header "Authorization: Bearer $${MCP_KEY_ENV}" --scope user`,
      cursor: JSON.stringify(
        { mcpServers: { uisqueezy: { url, headers: { Authorization: `Bearer \${env:${MCP_KEY_ENV}}` } } } },
        null,
        2,
      ),
      vscode: JSON.stringify(
        {
          inputs: [{ type: 'promptString', id: 'uisqueezy-key', description: 'UISqueezy MCP key', password: true }],
          // biome-ignore lint/suspicious/noTemplateCurlyInString: VS Code's own input syntax, written as is
          servers: { uisqueezy: { type: 'http', url, headers: { Authorization: 'Bearer ${input:uisqueezy-key}' } } },
        },
        null,
        2,
      ),
      codex: `[mcp_servers.uisqueezy]\nurl = "${url}"\nbearer_token_env_var = "${MCP_KEY_ENV}"`,
    }
  }
}
