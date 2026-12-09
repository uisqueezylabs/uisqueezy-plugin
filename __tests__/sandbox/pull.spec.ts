/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { MODES_LIMITED_DATA_KEY, PLUGIN_DATA_KEYS } from '@sandbox/figma'
import { type IPullPayload, PullCollector, PullService } from '@sandbox/pull'
import { formatErrors, validatePullPayload } from '@tests/helpers/contract-validators'
import { alias, fakeCollection, fakeSource, fakeVariable, stubFigmaGlobal } from '@tests/helpers/fake-figma'
import { beforeEach, describe, expect, it } from 'vitest'

const PROJECT = '9c7c7e77-c1f2-4619-adf4-42c41c4c95c5'
const blue = { r: 0.2, g: 0.4, b: 0.8, a: 1 }
const halfWhite = { r: 1, g: 1, b: 1, a: 0.5 }

function fixture() {
  const theme = fakeCollection('C:1', 'Theme', [
    ['m-light', 'Light'],
    ['m-dark', 'Dark'],
  ])
  // Spacing is marked as mode-limited by an earlier push (Figma Starter): pull sends modesLimited.
  const spacing = fakeCollection('C:2', 'Spacing', [['m-s', 'Value']], { [MODES_LIMITED_DATA_KEY]: '1' })
  const flags = fakeCollection('C:3', 'Flags', [
    ['m-a', 'A'],
    ['m-b', 'B'],
  ])

  const variables = [
    fakeVariable({
      id: 'V:1',
      name: 'brand/500',
      collection: 'C:1',
      type: 'COLOR',
      scopes: ['ALL_FILLS'],
      values: { 'm-light': blue, 'm-dark': halfWhite },
    }),
    fakeVariable({
      id: 'V:2',
      name: 'surface/accent',
      collection: 'C:1',
      type: 'COLOR',
      scopes: ['ALL_FILLS'],
      values: { 'm-light': alias('V:1'), 'm-dark': alias('V:1') },
    }),
    fakeVariable({
      id: 'V:3',
      name: 'space/m',
      collection: 'C:2',
      type: 'FLOAT',
      scopes: ['GAP'],
      values: { 'm-s': 16 },
    }),
    fakeVariable({
      id: 'V:4',
      name: 'space/gap',
      collection: 'C:2',
      type: 'FLOAT',
      scopes: ['GAP'],
      values: { 'm-s': alias('V:3') },
    }),
    fakeVariable({
      id: 'V:5',
      name: 'space/remote',
      collection: 'C:2',
      type: 'FLOAT',
      scopes: ['GAP'],
      values: { 'm-s': alias('V:404') },
    }),
    fakeVariable({
      id: 'V:6',
      name: 'space/ratio',
      collection: 'C:2',
      type: 'FLOAT',
      scopes: ['GAP'],
      values: { 'm-s': 1.5 },
      pluginData: { [PLUGIN_DATA_KEYS.pullFormat]: 'number' },
    }),
    fakeVariable({
      id: 'V:7',
      name: 'color/core/lime/40',
      collection: 'C:2',
      type: 'COLOR',
      scopes: ['ALL_FILLS'],
      values: { 'm-s': alias('V:1') },
    }),
    fakeVariable({
      id: 'V:8',
      name: 'enabled',
      collection: 'C:3',
      type: 'BOOLEAN',
      values: { 'm-a': true, 'm-b': false },
    }),
  ]
  return fakeSource([theme, spacing, flags], variables)
}

const findItem = (payload: IPullPayload, id: string) =>
  PullCollector.collectItems(payload).find((item) => item.figmaVariableId === id)

describe('pull v2 payload', () => {
  let payload: IPullPayload

  beforeEach(async () => {
    payload = await PullService.collect(PROJECT, fixture())
  })

  it('conforms to the shared pull schema', () => {
    expect(payload.schemaVersion).toBe(2)
    expect(validatePullPayload(payload), formatErrors(validatePullPayload.errors)).toBe(true)
  })

  it('lists only the collections its items live in, with their modes', () => {
    expect(payload.collections).toEqual([
      {
        id: 'C:1',
        name: 'Theme',
        defaultModeId: 'm-light',
        modes: [
          { id: 'm-light', name: 'Light' },
          { id: 'm-dark', name: 'Dark' },
        ],
      },
      { id: 'C:2', name: 'Spacing', defaultModeId: 'm-s', modes: [{ id: 'm-s', name: 'Value' }], modesLimited: true },
    ])
  })

  it('sends the value of every mode, with alpha as #rrggbbaa', () => {
    expect(findItem(payload, 'V:1')).toMatchObject({
      figmaCollectionId: 'C:1',
      hex: '#3366cc',
      valuesByMode: { 'm-light': { value: '#3366cc' }, 'm-dark': { value: '#ffffff80' } },
    })
  })

  it('keeps aliases as the direct target with the value resolved in each mode', () => {
    expect(findItem(payload, 'V:2')?.valuesByMode).toEqual({
      'm-light': { alias: 'V:1', resolvedValue: '#3366cc' },
      'm-dark': { alias: 'V:1', resolvedValue: '#ffffff80' },
    })
    expect(findItem(payload, 'V:4')).toMatchObject({
      value: '16px',
      valuesByMode: { 'm-s': { alias: 'V:3', resolvedValue: '16px' } },
    })
  })

  it("reads an alias into another collection in that collection's default mode", () => {
    expect(findItem(payload, 'V:7')?.valuesByMode).toEqual({ 'm-s': { alias: 'V:1', resolvedValue: '#3366cc' } })
  })

  it('puts "color/core/<family>/<tone>" from a user collection into its colour group', () => {
    expect(payload.colorGroups.lime?.map((entry) => entry.figmaVariableId)).toEqual(['V:7'])
  })

  it('uses the pull format a push stored on the variable', () => {
    expect(findItem(payload, 'V:6')).toMatchObject({ value: '1.5', valuesByMode: { 'm-s': { value: '1.5' } } })
  })

  it('skips variables whose value cannot be resolved (remote library) and booleans', () => {
    expect(findItem(payload, 'V:5')).toBeUndefined()
    expect(findItem(payload, 'V:8')).toBeUndefined()
  })
})

describe('pull colour groups of multi-brand paths', () => {
  const brandColor = (id: string, name: string) =>
    fakeVariable({ id, name, collection: 'C:9', type: 'COLOR', scopes: ['ALL_FILLS'], values: { 'm-v': blue } })

  it('keeps the same tone of different brands apart and leaves short paths as before', async () => {
    const source = fakeSource(
      [fakeCollection('C:9', 'kurumsal-buyuk-set', [['m-v', 'Value']])],
      [
        brandColor('V:a', 'color/alpha/cyan/100'),
        brandColor('V:b', 'color/beta/cyan/100'),
        brandColor('V:c', 'color/alpha/semantic/cyan-soft'),
        brandColor('V:d', 'color/blue/500'),
        brandColor('V:e', 'color/primary'),
      ],
    )

    const payload = await PullService.collect(PROJECT, source)
    const ids = (group: string) => payload.colorGroups[group]?.map((entry) => entry.figmaVariableId)

    expect(ids('alpha/cyan')).toEqual(['V:a'])
    expect(ids('beta/cyan')).toEqual(['V:b'])
    expect(ids('alpha/semantic')).toEqual(['V:c'])
    expect(ids('blue')).toEqual(['V:d'])
    expect(ids('color')).toEqual(['V:e'])
    expect(payload.colorGroups.cyan).toBeUndefined()
  })

  it('sends colors without a tone number as number 0 under their Figma name, none dropped', async () => {
    const source = fakeSource(
      [fakeCollection('C:9', 'Value', [['m-v', 'Value']])],
      [brandColor('V:p', 'color/primary'), brandColor('V:s', 'color/success'), brandColor('V:k', 'color/sky-strong')],
    )

    const payload = await PullService.collect(PROJECT, source)

    expect(payload.colorGroups.color?.map((entry) => [entry.name, entry.number])).toEqual([
      ['color/primary', 0],
      ['color/sky-strong', 0],
    ])
    expect(payload.successColor.map((entry) => [entry.name, entry.number])).toEqual([['color/success', 0]])
  })
})

describe('PullService.pullAndSend', () => {
  beforeEach(() => {
    stubFigmaGlobal()
  })

  it('returns the count and the server response', async () => {
    const sent: IPullPayload[] = []
    const result = await PullService.pullAndSend(
      PROJECT,
      async (payload) => {
        sent.push(payload)
        return { updated: 3 }
      },
      { source: fixture() },
    )

    expect(result.response).toEqual({ updated: 3 })
    expect(result.count).toBeGreaterThan(0)
    expect(sent[0].schemaVersion).toBe(2)
  })

  it('refuses a payload over 1 MiB before uploading it', async () => {
    const collection = fakeCollection('C:9', 'Huge', [['m', 'Value']])
    const variables = Array.from({ length: 6000 }, (_, i) =>
      fakeVariable({
        id: `V:${i}`,
        name: `shadow/${'x'.repeat(120)}-${i}`,
        collection: 'C:9',
        type: 'STRING',
        scopes: ['ALL_SCOPES'],
        values: { m: '0 1px 2px rgba(0,0,0,0.2)' },
      }),
    )
    let uploaded = false

    await expect(
      PullService.pullAndSend(
        PROJECT,
        async () => {
          uploaded = true
        },
        { source: fakeSource([collection], variables) },
      ),
    ).rejects.toThrow(PullService.TOO_LARGE_MESSAGE)
    expect(uploaded).toBe(false)
  })
})
