/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { IFigmaPullPayloadV3 } from '@contract/v3'
import { EXPORT_FILE_NAME, EXPORT_SETS, exportSetPayload } from '@tests/helpers/export-sets'
import { beforeAll, describe, expect, it } from 'vitest'
import { ExportFormats } from '@/shared'
import { LocalExporter } from '@/shared/export/local'
import type { ExportColorFormat, ExportFormatId, IExportOptions, IExportResult } from '@/types'

/**
 * Golden files: UISqueezy's export endpoint rendered every set and variant below (same Figma pull
 * payload, project "Test file" / `test-file`). The plugin must write the same bytes.
 */
const FIXTURES = join(__dirname, '__fixtures__')

type GoldenFile = 'css' | 'scss' | 'less' | 'dtcg' | 'resolver' | 'tailwind' | 'ts' | 'js' | 'dts' | 'swift' | 'kotlin'

interface IVariant {
  name: string
  formats?: GoldenFile[]
  collections?: string[]
  resolveAliases?: boolean
  modes?: string[]
  colorFormat?: ExportColorFormat
  prefix?: string
  resetDefaults?: boolean
  packageName?: string
}

const EXTENSIONS: Record<GoldenFile, string> = {
  css: 'css',
  scss: 'scss',
  less: 'less',
  dtcg: 'tokens.json',
  resolver: 'resolver.json',
  tailwind: 'tailwind.css',
  ts: 'tokens.ts',
  js: 'tokens.js',
  dts: 'tokens.d.ts',
  swift: 'swift',
  kotlin: 'kt',
}

const ALL_FILES = Object.keys(EXTENSIONS) as GoldenFile[]

/** The export format that writes a golden file, and the part of the result that holds it. */
const SOURCES: Record<GoldenFile, [ExportFormatId, (result: IExportResult) => string | undefined]> = {
  css: ['css', (r) => r.content],
  scss: ['scss', (r) => r.content],
  less: ['less', (r) => r.content],
  dtcg: ['dtcg', (r) => r.content],
  resolver: ['dtcg', (r) => r.resolver],
  tailwind: ['tailwind', (r) => r.content],
  ts: ['ts', (r) => r.content],
  js: ['js', (r) => r.content],
  dts: ['js', (r) => r.typings],
  swift: ['swift', (r) => r.content],
  kotlin: ['kotlin', (r) => r.content],
}

const read = (...parts: string[]) => readFileSync(join(FIXTURES, ...parts), 'utf8')

function optionsOf(variant: IVariant, format: ExportFormatId): IExportOptions {
  return {
    format,
    modes: variant.modes ?? null,
    resetDefaults: variant.resetDefaults ?? false,
    packageName: variant.packageName ?? '',
    colorFormat: variant.colorFormat ?? null,
    prefix: variant.prefix ?? '',
    collections: variant.collections ?? null,
    aliases: variant.resolveAliases ? 'resolve' : 'keep',
  }
}

const exporterOf = (payload: IFigmaPullPayloadV3) =>
  new LocalExporter(payload, { name: EXPORT_FILE_NAME, base: 'test-file', origin: 'uisqueezy' })

describe('LocalExporter', () => {
  for (const set of EXPORT_SETS) {
    describe(set.name, () => {
      let exporter: LocalExporter
      beforeAll(async () => {
        exporter = exporterOf(await exportSetPayload(set))
      })

      const variants = JSON.parse(read(set.name, 'variants.json')) as IVariant[]
      for (const variant of variants) {
        for (const file of variant.formats ?? ALL_FILES) {
          const golden = join(FIXTURES, set.name, `${variant.name}.${EXTENSIONS[file]}`)
          if (!existsSync(golden)) continue
          it(`writes ${variant.name}.${EXTENSIONS[file]} as UISqueezy does`, () => {
            const [format, pick] = SOURCES[file]
            const result = exporter.export(optionsOf(variant, format))
            const content = pick(result)
            // Without modes the export screen shows no resolver file
            if (file === 'resolver' && !result.hasModes) expect(content).toBeUndefined()
            else expect(content).toBe(readFileSync(golden, 'utf8'))
          })
        }
      }
    })
  }

  it('lists the collections with more than one mode as mode axes', async () => {
    const set = EXPORT_SETS.find((entry) => entry.name === '03-urun-ekibi-light-dark')
    const exporter = exporterOf(await exportSetPayload(set as (typeof EXPORT_SETS)[number]))

    expect(exporter.axes()).toEqual([
      {
        key: 'theme',
        name: 'Theme',
        modes: [
          { key: 'light', name: 'Light', isDefault: true },
          { key: 'dark', name: 'Dark', isDefault: false },
        ],
      },
    ])
  })

  it('writes the header for the open Figma file and names the modules "tokens"', async () => {
    const exporter = new LocalExporter(await exportSetPayload(EXPORT_SETS[0]), { name: 'Brand kit' })

    const css = exporter.export(optionsOf({ name: 'default' }, 'css')).content
    const js = exporter.export(optionsOf({ name: 'default' }, 'js'))

    expect(css).toContain('from the "Brand kit" design tokens.')
    expect(css).toContain('To change a value, update the variables in Figma and export again.')
    expect(js.content).toContain('Types: tokens.tokens.d.ts (format=dts)')
    expect(exporter.export(optionsOf({ name: 'default' }, 'swift')).content).toContain('public enum BrandKitTokens {')
  })

  it('bundles the picked formats in the export screen order', async () => {
    const exporter = exporterOf(await exportSetPayload(EXPORT_SETS[0]))
    const order = ExportFormats.all.map((format) => format.id)

    const results = exporter.bundle(optionsOf({ name: 'default' }, 'css'), ['kotlin', 'css', 'ts'], order)

    expect(results.map((result) => result.format)).toEqual(['css', 'ts', 'kotlin'])
  })
})
