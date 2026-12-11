/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import { PLUGIN_DATA_KEYS } from '@sandbox/figma'
import { type IPullSourceV3, PullCollectorV3, PullService } from '@sandbox/pull'
import { formatErrors, validatePullPayloadV3 } from '@tests/helpers/contract-validators'
import { alias, fakeCollection, fakeVariable } from '@tests/helpers/fake-figma'
import { describe, expect, it } from 'vitest'

const FILE_ID = '9b2e6c1a-4f53-4d0e-9a51-6f3f2b1c7d10'

function pluginData(initial: Record<string, string> = {}) {
  const data = { ...initial }
  return {
    data,
    getPluginData: (key: string) => data[key] ?? '',
    setPluginData: (key: string, value: string) => {
      data[key] = value
    },
  }
}

function textStyle(id: string, name: string, extra: Partial<TextStyle> = {}): TextStyle {
  return {
    id,
    name,
    key: `key-${id}`,
    type: 'TEXT',
    description: '',
    fontName: { family: 'Inter', style: 'Bold' },
    fontSize: 24,
    lineHeight: { unit: 'PERCENT', value: 120 },
    letterSpacing: { unit: 'PIXELS', value: 0 },
    paragraphSpacing: 0,
    paragraphIndent: 0,
    textCase: 'ORIGINAL',
    textDecoration: 'NONE',
    leadingTrim: 'NONE',
    listSpacing: 0,
    ...pluginData(),
    ...extra,
  } as unknown as TextStyle
}

function effectStyle(id: string, name: string, effects: Effect[], extra: Partial<EffectStyle> = {}): EffectStyle {
  return {
    id,
    name,
    key: `key-${id}`,
    type: 'EFFECT',
    description: '',
    effects,
    ...pluginData(),
    ...extra,
  } as unknown as EffectStyle
}

function file(): IPullSourceV3 & { byId: Map<string, Variable> } {
  const primitives = Object.assign(fakeCollection('C:1', 'Primitives', [['1:0', 'Value']]), { key: 'col-1' })
  const theme = Object.assign(
    fakeCollection('C:2', 'Theme', [
      ['2:0', 'Light'],
      ['2:1', 'Dark'],
    ]),
    { key: 'col-2' },
  )
  const blue = Object.assign(
    fakeVariable({
      id: 'V:blue',
      name: 'color/blue/500',
      collection: 'C:1',
      type: 'COLOR',
      scopes: ['ALL_FILLS'],
      values: { '1:0': { r: 0.2, g: 0.4, b: 1, a: 1 } },
      pluginData: { [PLUGIN_DATA_KEYS.tokenId]: 'tok-blue' },
    }),
    { key: 'k-blue', description: 'Brand blue', codeSyntax: { WEB: 'var(--blue-500)' }, hiddenFromPublishing: false },
  )
  const space = Object.assign(
    fakeVariable({
      id: 'V:space',
      name: 'space/4',
      collection: 'C:1',
      type: 'FLOAT',
      scopes: ['GAP'],
      values: { '1:0': 16 },
    }),
    { key: 'k-space', description: '', codeSyntax: {} },
  )
  const primary = Object.assign(
    fakeVariable({
      id: 'V:primary',
      name: 'primary',
      collection: 'C:2',
      type: 'COLOR',
      scopes: [],
      values: { '2:0': alias('V:blue'), '2:1': alias('V:remote') },
    }),
    { key: 'k-primary', description: '', codeSyntax: {} },
  )
  const gap = Object.assign(
    fakeVariable({ id: 'V:gap', name: 'gap', collection: 'C:2', type: 'FLOAT', values: { '2:0': alias('V:loop') } }),
    { key: 'k-gap', description: '', codeSyntax: {} },
  )
  const loop = Object.assign(
    fakeVariable({
      id: 'V:loop',
      name: 'loop',
      collection: 'C:2',
      type: 'FLOAT',
      values: { '2:0': alias('V:gap'), '2:1': 4 },
    }),
    { key: 'k-loop', description: '', codeSyntax: {} },
  )
  const remote = Object.assign(
    fakeVariable({
      id: 'V:remote',
      name: 'lib/blue',
      collection: 'C:lib',
      type: 'COLOR',
      remote: true,
      values: { 'L:0': { r: 0, g: 0, b: 0.5, a: 1 } },
    }),
    { key: 'k-remote', description: '', codeSyntax: {} },
  )
  const all = [blue, space, primary, gap, loop]
  const byId = new Map([...all, remote].map((variable) => [variable.id, variable]))
  return {
    byId,
    collections: [primitives, theme],
    variables: [...all, remote],
    textStyles: [
      textStyle('S:h1', 'heading/h1', {
        boundVariables: { fontSize: alias('V:space'), listSpacing: alias('V:space') } as TextStyle['boundVariables'],
      }),
    ],
    effectStyles: [
      effectStyle('S:shadow', 'shadow/md', [
        {
          type: 'DROP_SHADOW',
          color: { r: 0, g: 0, b: 0, a: 0.2 },
          offset: { x: 0, y: 4 },
          radius: 8,
          spread: 0,
          visible: true,
          blendMode: 'NORMAL',
          showShadowBehindNode: false,
          boundVariables: { radius: alias('V:space') },
        } as unknown as Effect,
        { type: 'LAYER_BLUR', radius: 4, visible: true } as unknown as Effect,
        { type: 'NOISE', visible: true, noiseSize: 2 } as unknown as Effect,
      ]),
    ],
    getVariableById: async (id) => byId.get(id) ?? null,
  }
}

describe('PullCollectorV3', () => {
  it('sends the file as Figma has it and the payload matches the v3 schema', async () => {
    const payload = await PullCollectorV3.collect(file(), { uisqueezyFileId: FILE_ID, fileName: 'Acme DS' })
    expect(validatePullPayloadV3(payload), formatErrors(validatePullPayloadV3.errors)).toBe(true)
    expect(payload.scope).toBe('full')
    expect(payload.file).toEqual({ key: null, uisqueezyFileId: FILE_ID, name: 'Acme DS' })
    expect(payload.collections.map((collection) => [collection.id, collection.modes.length])).toEqual([
      ['C:1', 1],
      ['C:2', 2],
    ])
    expect(payload.variables.map((variable) => variable.id)).toEqual([
      'V:blue',
      'V:space',
      'V:primary',
      'V:gap',
      'V:loop',
    ])

    const blue = payload.variables[0]
    expect(blue).toMatchObject({
      name: 'color/blue/500',
      resolvedType: 'COLOR',
      scopes: ['ALL_FILLS'],
      codeSyntax: { WEB: 'var(--blue-500)' },
      description: 'Brand blue',
      uisqueezy: { tokenId: 'tok-blue' },
      valuesByMode: { '1:0': { value: { r: 0.2, g: 0.4, b: 1, a: 1 } } },
    })
    expect(payload.variables[1]).not.toHaveProperty('codeSyntax')
    expect(payload.variables[1]).not.toHaveProperty('uisqueezy')
  })

  it('keeps aliases with their resolved value, library key, and leaves out modes it cannot resolve', async () => {
    const payload = await PullCollectorV3.collect(file(), { uisqueezyFileId: FILE_ID })
    const primary = payload.variables.find((variable) => variable.id === 'V:primary')
    expect(primary?.valuesByMode).toEqual({
      '2:0': { alias: 'V:blue', resolvedValue: { r: 0.2, g: 0.4, b: 1, a: 1 } },
      '2:1': { alias: 'V:remote', aliasKey: 'k-remote', resolvedValue: { r: 0, g: 0, b: 0.5, a: 1 } },
    })
    const gap = payload.variables.find((variable) => variable.id === 'V:gap')
    expect(gap?.valuesByMode).toEqual({})
  })

  it('maps text and effect styles with their bindings; unknown effects pass through', async () => {
    const payload = await PullCollectorV3.collect(file(), { uisqueezyFileId: FILE_ID })
    expect(payload.textStyles?.[0]).toMatchObject({
      id: 'S:h1',
      name: 'heading/h1',
      fontName: { family: 'Inter', style: 'Bold' },
      lineHeight: { unit: 'PERCENT', value: 120 },
      boundVariables: { fontSize: { id: 'V:space' } },
    })
    expect(payload.textStyles?.[0]?.boundVariables).not.toHaveProperty('listSpacing')
    expect(payload.effectStyles?.[0]?.effects).toEqual([
      {
        type: 'DROP_SHADOW',
        color: { r: 0, g: 0, b: 0, a: 0.2 },
        offset: { x: 0, y: 4 },
        radius: 8,
        spread: 0,
        visible: true,
        blendMode: 'NORMAL',
        showShadowBehindNode: false,
        boundVariables: { radius: { id: 'V:space' } },
      },
      { type: 'LAYER_BLUR', radius: 4, visible: true },
      { type: 'NOISE', visible: true, noiseSize: 2 },
    ])
  })

  it('a collection filter sends only those collections, without styles (scope partial)', async () => {
    const payload = await PullCollectorV3.collect(file(), { uisqueezyFileId: FILE_ID, collectionIds: ['C:2'] })
    expect(validatePullPayloadV3(payload), formatErrors(validatePullPayloadV3.errors)).toBe(true)
    expect(payload.scope).toBe('partial')
    expect(payload.collections.map((collection) => collection.id)).toEqual(['C:2'])
    expect(payload.variables.every((variable) => variable.collectionId === 'C:2')).toBe(true)
    expect(payload).not.toHaveProperty('textStyles')
  })
})

describe('PullService.pullAndSendV3', () => {
  it('stores the ids UISqueezy answered with on the variables and styles', async () => {
    const source = file()
    const result = await PullService.pullAndSendV3(
      async () => ({
        updated: 2,
        report: { tokenIds: { 'V:blue': 'tok-blue', 'V:space': 'tok-space' }, styleIds: { 'S:h1': 'sty-h1' } },
      }),
      { source, uisqueezyFileId: FILE_ID },
    )
    expect(result.count).toBe(7)
    expect(source.byId.get('V:space')?.getPluginData(PLUGIN_DATA_KEYS.tokenId)).toBe('tok-space')
    expect(source.textStyles[0]?.getPluginData(PLUGIN_DATA_KEYS.styleId)).toBe('sty-h1')
  })

  it('refuses an empty file and a payload over the v3 body limit', async () => {
    const empty = { ...file(), collections: [], variables: [], textStyles: [], effectStyles: [] }
    await expect(
      PullService.pullAndSendV3(async () => ({}), { source: empty, uisqueezyFileId: FILE_ID }),
    ).rejects.toThrow(/No variables or styles found/)

    const big = file()
    big.variables[0] = Object.assign(big.variables[0] as Variable, { description: 'x'.repeat(5 * 1024 * 1024) })
    await expect(
      PullService.pullAndSendV3(async () => ({}), { source: big, uisqueezyFileId: FILE_ID }),
    ).rejects.toThrow(PullService.TOO_LARGE_V3_MESSAGE)
  })
})
