/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IFigmaPullPayloadV3, IFigmaPushManifestV3, IPullVariableV3, IPushVariableV3 } from '@contract/v3'
import { SyncDiff } from '@sandbox/push'
import { describe, expect, it } from 'vitest'

const RED = { r: 1, g: 0, b: 0, a: 1 }
const BLUE = { r: 0, g: 0, b: 1, a: 1 }

function manifest(variables: Partial<IPushVariableV3>[]): IFigmaPushManifestV3 {
  return {
    schemaVersion: 3,
    projectId: 'p1',
    generatedAt: '2026-12-12T00:00:00.000Z',
    file: { uisqueezyFileId: 'f1', firstPushToFile: false },
    baseFontSize: 16,
    collections: [
      {
        id: 'c1',
        name: 'Theme',
        hiddenFromPublishing: false,
        figmaCollectionId: null,
        modes: [
          { id: 'm-light', name: 'Light', figmaModeId: null },
          { id: 'm-dark', name: 'Dark', figmaModeId: null },
        ],
      },
    ],
    variables: variables.map((variable, order) => ({
      order,
      tokenId: `t${order}`,
      collectionId: 'c1',
      name: `color/${order}`,
      resolvedType: 'COLOR',
      scopes: [],
      codeSyntax: {},
      description: '',
      hiddenFromPublishing: false,
      figmaVariableId: null,
      valuesByMode: { 'm-light': { value: RED }, 'm-dark': { value: BLUE } },
      syncState: 'unchanged',
      manifestHash: 'h',
      ...variable,
    })),
    unsupported: [],
    deletedInUISqueezy: [],
    textStyles: [],
    effectStyles: [],
    deletedStylesInUISqueezy: [],
  }
}

function payload(variables: Partial<IPullVariableV3>[]): IFigmaPullPayloadV3 {
  return {
    schemaVersion: 3,
    file: { uisqueezyFileId: 'f1', fileName: 'Test file' },
    collections: [
      {
        id: 'VC:1',
        name: 'Theme',
        defaultModeId: '1:0',
        modes: [
          { id: '1:0', name: 'Light' },
          { id: '1:1', name: 'Dark' },
        ],
      },
    ],
    variables: variables.map((variable, index) => ({
      id: `V:${index}`,
      collectionId: 'VC:1',
      name: `color/${index}`,
      resolvedType: 'COLOR',
      scopes: [],
      valuesByMode: { '1:0': { value: RED }, '1:1': { value: BLUE } },
      ...variable,
    })),
    textStyles: [],
    effectStyles: [],
  } as unknown as IFigmaPullPayloadV3
}

describe('SyncDiff', () => {
  it('finds no difference when the file holds the project tokens', () => {
    const diff = SyncDiff.compare(manifest([{}, {}]), payload([{}, {}]))

    expect(diff).toEqual({
      projectId: 'p1',
      changed: 0,
      onlyInFigma: 0,
      onlyInUISqueezy: 0,
      figmaCount: 2,
      uisqueezyCount: 2,
    })
  })

  it('counts changed values, and variables on one side only', () => {
    const diff = SyncDiff.compare(
      manifest([{}, {}, { name: 'color/only-project' }]),
      payload([{ valuesByMode: { '1:0': { value: RED }, '1:1': { value: RED } } }, {}, { name: 'color/only-file' }]),
    )

    expect(diff).toMatchObject({ changed: 1, onlyInFigma: 1, onlyInUISqueezy: 1 })
  })

  it('ignores rounding noise in colors', () => {
    const near = { r: 0.99999, g: 0, b: 0, a: 1 }
    const diff = SyncDiff.compare(
      manifest([{}]),
      payload([{ valuesByMode: { '1:0': { value: near }, '1:1': { value: BLUE } } }]),
    )

    expect(diff.changed).toBe(0)
  })

  it('matches a renamed variable by its Figma id or token id', () => {
    const diff = SyncDiff.compare(
      manifest([{ figmaVariableId: 'V:0', name: 'color/renamed' }, { name: 'color/other' }]),
      payload([{}, { uisqueezy: { tokenId: 't1' } }]),
    )

    expect(diff).toMatchObject({ changed: 0, onlyInFigma: 0, onlyInUISqueezy: 0 })
  })

  it('compares aliases by the token they point to', () => {
    const alias = { aliasTokenId: 't0', resolvedValue: RED }
    const diff = SyncDiff.compare(
      manifest([{}, { valuesByMode: { 'm-light': alias, 'm-dark': alias } }]),
      payload([
        {},
        {
          valuesByMode: {
            '1:0': { alias: 'V:0', resolvedValue: RED },
            '1:1': { value: RED },
          },
        },
      ]),
    )

    expect(diff.changed).toBe(1)
  })

  it('counts a mode the file does not have as a difference', () => {
    const file = payload([{}])
    file.collections[0].modes = [{ id: '1:0', name: 'Light' }]

    expect(SyncDiff.compare(manifest([{}]), file).changed).toBe(1)
  })

  it('asks for every file variable when the project is empty', () => {
    const diff = SyncDiff.compare(manifest([]), payload([{}, {}, {}]))

    expect(diff).toMatchObject({ uisqueezyCount: 0, onlyInFigma: 3, changed: 0 })
  })
})
