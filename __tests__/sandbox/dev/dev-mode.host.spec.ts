/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { DevModeHost } from '@sandbox/dev/dev-mode.host'
import { SelectionInspector } from '@sandbox/dev/selection.inspector'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { PluginMessage } from '@/types'

vi.mock('@sandbox/host/messengers', () => ({ uiMessenger: { send: vi.fn() } }))

const alias = (id: string) => ({ type: 'VARIABLE_ALIAS', id })

function stubDevFigma(mode: 'inspect' | 'codegen' = 'inspect') {
  const variables: Record<string, unknown> = {
    'VariableID:1': {
      id: 'VariableID:1',
      name: 'color/primary/500',
      variableCollectionId: 'c1',
      resolvedType: 'COLOR',
      remote: false,
      codeSyntax: {},
      resolveForConsumer: () => ({ value: { r: 0, g: 0, b: 1, a: 1 }, resolvedType: 'COLOR' }),
    },
    'VariableID:lib': {
      id: 'VariableID:lib',
      name: 'Spacing/Large',
      variableCollectionId: 'c2',
      resolvedType: 'FLOAT',
      remote: true,
      codeSyntax: { WEB: 'var(--space-lg)' },
      resolveForConsumer: () => ({ value: 24, resolvedType: 'FLOAT' }),
    },
  }
  const generate: Array<(event: unknown) => unknown> = []
  vi.stubGlobal('figma', {
    editorType: 'dev',
    mode,
    variables: {
      getVariableByIdAsync: vi.fn(async (id: string) => variables[id] ?? null),
      getVariableCollectionByIdAsync: vi.fn(async (id: string) => ({
        id,
        name: id === 'c1' ? 'Primitives' : 'Library',
      })),
    },
    getStyleByIdAsync: vi.fn(async (id: string) => (id === 'S:text' ? { name: 'heading/h1' } : null)),
    codegen: { on: vi.fn((_event: string, callback: (event: unknown) => unknown) => generate.push(callback)) },
  })
  return { generate }
}

const frame = {
  id: '1:2',
  name: 'Card',
  type: 'FRAME',
  boundVariables: {
    fills: [alias('VariableID:1')],
    itemSpacing: alias('VariableID:lib'),
    strokes: [alias('VariableID:gone')],
  },
  textStyleId: 'S:text',
  effectStyleId: '',
} as unknown as SceneNode

describe('Dev Mode', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('reads a layer’s tokens with the export names, library names from code syntax, and its styles', async () => {
    stubDevFigma()
    const inspected = await SelectionInspector.node(
      frame,
      new Map([['VariableID:1', { css: '--color-primary-500', scss: '$color-primary-500' }]]),
    )
    expect(inspected).toEqual({
      id: '1:2',
      name: 'Card',
      type: 'FRAME',
      tokens: [
        {
          field: 'fills',
          variableId: 'VariableID:1',
          name: 'color/primary/500',
          collectionName: 'Primitives',
          type: 'COLOR',
          value: '#0000ff',
          swatch: '#0000ff',
          cssName: '--color-primary-500',
          scssName: '$color-primary-500',
          remote: false,
        },
        {
          field: 'itemSpacing',
          variableId: 'VariableID:lib',
          name: 'Spacing/Large',
          collectionName: 'Library',
          type: 'FLOAT',
          value: '24px',
          cssName: '--space-lg',
          scssName: '$space-lg',
          remote: true,
        },
      ],
      styles: [{ kind: 'text', name: 'heading/h1' }],
    })
  })

  it('never handles messages that write, and knows the code panel from the Inspect panel', () => {
    stubDevFigma('codegen')
    expect(DevModeHost.isDev()).toBe(true)
    expect(DevModeHost.isCodegen()).toBe(true)
    for (const type of ['sync', 'pull', 'push-apply', 'create-project', 'save-config', 'start-plugin-login']) {
      expect(DevModeHost.blocks({ type } as PluginMessage)).toBe(true)
    }
    for (const type of ['fetch-design-tokens', 'fetch-dev-names', 'set-locale', 'copy']) {
      expect(DevModeHost.blocks({ type } as PluginMessage)).toBe(false)
    }
  })
})
