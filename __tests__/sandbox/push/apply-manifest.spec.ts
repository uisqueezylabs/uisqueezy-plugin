/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IFigmaPushManifest, IPushVariable } from '@contract'
import manifestFixture from '@contract/__fixtures__/push-manifest.json'
import { PLUGIN_DATA_KEYS } from '@sandbox/figma'
import { PullCollectionMapper } from '@sandbox/pull'
import { COLLECTION_DATA_KEYS, ManifestApplier } from '@sandbox/push'
import { clone, formatErrors, validatePushAck } from '@tests/helpers/contract-validators'
import { FakeFigmaFile } from '@tests/helpers/fake-figma'
import { describe, expect, it } from 'vitest'

const PROJECT = '0b6a3f2e-1111-4111-8111-111111111111'
const PALETTE = '6f1c0a52-8b1e-4c63-9a7a-2b9c7d1e0f11'
const BUTTON = '7a2d1b63-9c2f-4d74-8b8b-3cad8e2f1022'
const SPACE = '8b3e2c74-ad30-4e85-9c9c-4dbe9f302133'

/** The backend fixture: a new Theme axis (Light/Dark) and an already linked Spacing collection. */
const manifest = () => clone(manifestFixture) as IFigmaPushManifest
const variable = (m: IFigmaPushManifest, tokenId: string) =>
  m.variables.find((item) => item.tokenId === tokenId) as IPushVariable

/** The file as the backend last saw it: Spacing with space-m = 16. */
function linkedFile(options?: ConstructorParameters<typeof FakeFigmaFile>[0], spaceM = 16) {
  const file = new FakeFigmaFile(options)
  const spacing = file.addCollection('Spacing', [['2:0', 'Value']], 'VariableCollectionId:2:0')
  file.addVariable('space-m', spacing, 'FLOAT', { '2:0': spaceM }, 'VariableID:2:1')
  return file
}

const statusOf = (ack: { results: Array<{ status: string; tokenId?: string }> }, tokenId: string) =>
  ack.results.find((result) => result.tokenId === tokenId)?.status

describe('ManifestApplier.apply', () => {
  it('creates the Theme axis with both modes, writes values and aliases, and returns a valid ack', async () => {
    const file = linkedFile()

    const result = await ManifestApplier.apply(manifest(), { projectId: PROJECT, api: file })

    expect(validatePushAck(result.ack), formatErrors(validatePushAck.errors)).toBe(true)
    expect(result).toMatchObject({ created: 2, updated: 1, unchanged: 0, conflicts: [], failures: [], warnings: [] })

    const theme = file.collections.find((collection) => collection.name === 'Theme')!
    expect(theme.modes.map((mode) => mode.name)).toEqual(['Light', 'Dark'])
    expect(theme.getPluginData(COLLECTION_DATA_KEYS.collectionKey)).toBe('axis:theme')

    const [light, dark] = theme.modes.map((mode) => mode.modeId)
    const palette = file.byName('palette/500')!
    const button = file.byName('button-bg')!
    expect(palette.valuesByMode[light]).toEqual({ r: 0.2314, g: 0.5098, b: 0.9647, a: 1 })
    expect(button.valuesByMode[dark]).toEqual({ type: 'VARIABLE_ALIAS', id: palette.id })
    expect(palette.codeSyntax).toEqual({ WEB: 'var(--acme-color-blue-500)' })
    expect(palette.getPluginData(PLUGIN_DATA_KEYS.tokenId)).toBe(PALETTE)
    expect(palette.getPluginData(PLUGIN_DATA_KEYS.pullFormat)).toBe('hex')
    expect(palette.getPluginData(PLUGIN_DATA_KEYS.number)).toBe('500')

    expect(file.byName('space-m')?.valuesByMode['2:0']).toBe(24)
  })

  it('reports written values in pull format, keyed by Figma mode id', async () => {
    const file = linkedFile()
    const { ack } = await ManifestApplier.apply(manifest(), { projectId: PROJECT, api: file })
    const theme = file.collections.find((collection) => collection.name === 'Theme')!
    const [light, dark] = theme.modes.map((mode) => mode.modeId)

    const button = ack.results.find((result) => result.tokenId === BUTTON)!
    expect(button.valuesByMode).toEqual({
      [light]: { alias: file.byName('palette/500')?.id, resolvedValue: '#3b82f6' },
      [dark]: { alias: file.byName('palette/500')?.id, resolvedValue: '#1e3a8a' },
    })
    expect(ack.results.find((result) => result.tokenId === SPACE)?.valuesByMode).toEqual({ '2:0': { value: '24px' } })
    expect(ack.collections).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          key: 'axis:theme',
          name: 'Theme',
          modes: [
            { id: light, name: 'Light' },
            { id: dark, name: 'Dark' },
          ],
        }),
        expect.objectContaining({ key: 'figma:VariableCollectionId:2:0', id: 'VariableCollectionId:2:0' }),
      ]),
    )
  })

  it('skips a variable changed in Figma since the last sync, unless the user overwrites it', async () => {
    const file = linkedFile(undefined, 20)

    const skipped = await ManifestApplier.apply(manifest(), { projectId: PROJECT, api: file })
    expect(statusOf(skipped.ack, SPACE)).toBe('skipped_conflict')
    expect(skipped.conflicts).toEqual([{ tokenId: SPACE, name: 'space-m', module: 'spacing' }])
    expect(file.byName('space-m')?.valuesByMode['2:0']).toBe(20)

    const forced = await ManifestApplier.apply(manifest(), {
      projectId: PROJECT,
      api: file,
      overwriteTokenIds: new Set([SPACE]),
    })
    expect(statusOf(forced.ack, SPACE)).toBe('updated')
    expect(file.byName('space-m')?.valuesByMode['2:0']).toBe(24)
  })

  it('finds what an earlier push created even when its ack never reached the backend', async () => {
    const file = linkedFile()
    await ManifestApplier.apply(manifest(), { projectId: PROJECT, api: file })
    const before = { collections: file.collections.length, variables: file.variables.length }

    // Same manifest again (no figma ids for the new tokens), baseline now at the pushed value.
    const again = manifest()
    variable(again, SPACE).figmaBaseline = {
      figmaCollectionId: 'VariableCollectionId:2:0',
      valuesByMode: { '2:0': { value: '24px' } },
    }
    const second = await ManifestApplier.apply(again, { projectId: PROJECT, api: file })

    expect({ collections: file.collections.length, variables: file.variables.length }).toEqual(before)
    expect(second).toMatchObject({ created: 0, updated: 0, unchanged: 3 })
  })

  it('updates only the code syntax of an unchanged variable without counting it as a change', async () => {
    const file = linkedFile(undefined, 24)
    const m = manifest()
    variable(m, SPACE).figmaBaseline = {
      figmaCollectionId: 'VariableCollectionId:2:0',
      valuesByMode: { '2:0': { value: '24px' } },
    }
    file.byName('space-m')?.setVariableCodeSyntax('WEB', 'var(--old-name)')

    const result = await ManifestApplier.apply(m, { projectId: PROJECT, api: file })

    expect(statusOf(result.ack, SPACE)).toBe('unchanged')
    expect(result.codeSyntaxUpdated).toBe(1)
    expect(file.byName('space-m')?.codeSyntax).toEqual({ WEB: 'var(--acme-space-m)' })
  })

  it('keeps an existing code syntax when the manifest has none', async () => {
    const file = linkedFile()
    file.byName('space-m')?.setVariableCodeSyntax('WEB', 'var(--kept)')
    const m = manifest()
    delete variable(m, SPACE).codeSyntax

    await ManifestApplier.apply(m, { projectId: PROJECT, api: file })

    expect(file.byName('space-m')?.codeSyntax).toEqual({ WEB: 'var(--kept)' })
  })

  it('writes only the default mode when Figma refuses to add more modes', async () => {
    const file = linkedFile({ maxModes: 1 })

    const result = await ManifestApplier.apply(manifest(), { projectId: PROJECT, api: file })

    expect(result.warnings).toEqual([expect.stringContaining('Mode "Dark" could not be added')])
    const theme = file.collections.find((collection) => collection.name === 'Theme')!
    expect(theme.modes.map((mode) => mode.name)).toEqual(['Light'])
    const palette = result.ack.results.find((entry) => entry.tokenId === PALETTE)!
    expect(Object.keys(palette.valuesByMode!)).toEqual([theme.defaultModeId])
    expect(validatePushAck(result.ack)).toBe(true)
    // Later pulls send modesLimited: true for this collection
    expect(theme.getPluginData(COLLECTION_DATA_KEYS.modesLimited)).toBe('1')
    expect(PullCollectionMapper.toPullCollection(theme).modesLimited).toBe(true)
  })

  it('clears the mode limit once every mode fits again', async () => {
    const file = linkedFile()
    await ManifestApplier.apply(manifest(), { projectId: PROJECT, api: file })
    const theme = file.collections.find((collection) => collection.name === 'Theme')!
    theme.setPluginData(COLLECTION_DATA_KEYS.modesLimited, '1')

    await ManifestApplier.apply(manifest(), { projectId: PROJECT, api: file })

    expect(theme.getPluginData(COLLECTION_DATA_KEYS.modesLimited)).toBe('')
    expect(PullCollectionMapper.toPullCollection(theme)).not.toHaveProperty('modesLimited')
  })

  it('writes the scopes the manifest sends and leaves them alone when it sends none', async () => {
    const file = linkedFile()
    const m = manifest()
    variable(m, SPACE).scopes = ['GAP', 'WIDTH_HEIGHT']
    delete variable(m, PALETTE).scopes

    await ManifestApplier.apply(m, { projectId: PROJECT, api: file })

    expect(file.byName('space-m')?.scopes).toEqual(['GAP', 'WIDTH_HEIGHT'])
    expect(file.byName('palette/500')?.scopes).toEqual(['ALL_SCOPES'])
  })

  it('writes the resolved value when an alias target is not available', async () => {
    const file = linkedFile()
    const m = manifest()
    m.variables = m.variables.filter((item) => item.tokenId !== PALETTE)

    const result = await ManifestApplier.apply(m, { projectId: PROJECT, api: file })

    const button = file.byName('button-bg')!
    const light = file.collections
      .find((collection) => collection.name === 'Theme')
      ?.modes.map((mode) => mode.modeId)[0]
    expect(light).toBeDefined()
    expect(button.valuesByMode[light!]).toEqual({ r: 0.2314, g: 0.5098, b: 0.9647, a: 1 })
    expect(result.ack.results.find((entry) => entry.tokenId === BUTTON)?.valuesByMode?.[light!]).toEqual({
      value: '#3b82f6',
    })
  })

  it('never takes over a variable that belongs to another token', async () => {
    const file = linkedFile()
    const theme = file.addCollection(
      'Theme',
      [
        ['t:light', 'Light'],
        ['t:dark', 'Dark'],
      ],
      'VariableCollectionId:9:0',
    )
    theme.setPluginData(COLLECTION_DATA_KEYS.projectId, PROJECT)
    theme.setPluginData(COLLECTION_DATA_KEYS.collectionKey, 'axis:theme')
    const other = file.addVariable('palette/500', theme, 'COLOR', { 't:light': { r: 0, g: 0, b: 0, a: 1 } })
    other.setPluginData(PLUGIN_DATA_KEYS.tokenId, 'someone-else')

    const result = await ManifestApplier.apply(manifest(), { projectId: PROJECT, api: file })

    expect(statusOf(result.ack, PALETTE)).toBe('failed')
    expect(other.valuesByMode['t:light']).toEqual({ r: 0, g: 0, b: 0, a: 1 })
    expect(file.collections.filter((collection) => collection.name === 'Theme')).toHaveLength(1)
  })

  it('fails a variable whose Figma type differs instead of writing a wrong value', async () => {
    const file = new FakeFigmaFile()
    const spacing = file.addCollection('Spacing', [['2:0', 'Value']], 'VariableCollectionId:2:0')
    file.addVariable('space-m', spacing, 'STRING', { '2:0': '16px' }, 'VariableID:2:1')

    const result = await ManifestApplier.apply(manifest(), { projectId: PROJECT, api: file })

    expect(result.failures).toEqual([
      expect.objectContaining({ tokenId: SPACE, error: expect.stringContaining('STRING') }),
    ])
  })

  it('creates the collection and variables again when the linked collection was deleted in Figma', async () => {
    const file = linkedFile()
    const spacing = file.collections.find((collection) => collection.name === 'Spacing')!
    file.deleteInPanel(spacing)

    const result = await ManifestApplier.apply(manifest(), { projectId: PROJECT, api: file })

    expect(result).toMatchObject({ created: 3, updated: 0, unchanged: 0, failures: [] })
    expect(file.collections.map((collection) => collection.name).sort()).toEqual(['Spacing', 'Theme'])
    const space = file.byName('space-m')!
    const owner = file.collections.find((collection) => collection.id === space.variableCollectionId)
    expect(owner?.name).toBe('Spacing')
    expect(owner).not.toBe(spacing)
    expect(statusOf(result.ack, SPACE)).toBe('created')
    expect(validatePushAck(result.ack), formatErrors(validatePushAck.errors)).toBe(true)
  })
})

describe('ManifestApplier.needsLinkingFirst', () => {
  it('asks for a pull when a v1 sync collection exists and nothing is linked yet', async () => {
    const file = new FakeFigmaFile()
    file.addCollection('UISqueezy - Acme (0b6a3f2e)', ['Mode 1'])
    const m = manifest()
    m.collections.forEach((collection) => {
      collection.figmaCollectionId = null
    })
    m.variables.forEach((item) => {
      item.figmaVariableId = null
    })

    expect(await ManifestApplier.needsLinkingFirst(m, file)).toBe(true)
    expect(await ManifestApplier.needsLinkingFirst(manifest(), file)).toBe(false)
    expect(await ManifestApplier.needsLinkingFirst(m, new FakeFigmaFile())).toBe(false)
  })
})
