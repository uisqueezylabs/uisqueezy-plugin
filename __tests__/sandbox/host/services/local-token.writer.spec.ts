/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import { FakeFigmaFile } from '@tests/helpers/fake-figma'
import { beforeEach, describe, expect, it } from 'vitest'
import { LocalTokenWriter } from '@/sandbox/host/services/local-token.writer'
import type { ITokenDraft } from '@/types'

let file: FakeFigmaFile
let messages: Array<Record<string, unknown>>
let notes: string[]
let undoSteps: number

function stubFigma(): void {
  messages = []
  notes = []
  undoSteps = 0
  ;(globalThis as unknown as { figma: unknown }).figma = {
    ui: { postMessage: (message: Record<string, unknown>) => messages.push(message) },
    notify: (text: string) => notes.push(text),
    commitUndo: () => {
      undoSteps += 1
    },
    variables: {
      getVariableCollectionByIdAsync: (id: string) => file.getCollectionById(id),
      getVariableByIdAsync: (id: string) => file.getVariableById(id),
      createVariable: (name: string, collection: VariableCollection, type: VariableResolvedDataType) =>
        file.createVariable(name, collection, type),
      createVariableAlias: (target: Variable) => file.createAlias(target),
    },
  }
}

describe('LocalTokenWriter', () => {
  let collection: VariableCollection
  let brand: Variable

  beforeEach(() => {
    file = new FakeFigmaFile()
    collection = file.addCollection('Primitives', [
      ['m1', 'Light'],
      ['m2', 'Dark'],
    ])
    brand = file.addVariable('color/brand', collection, 'COLOR', {
      m1: { r: 1, g: 0, b: 0, a: 1 },
      m2: { r: 0, g: 0, b: 1, a: 1 },
    })
    stubFigma()
  })

  it('creates a token with a value per mode and a reference, as one undo step', async () => {
    const draft: ITokenDraft = {
      collectionId: collection.id,
      name: ' color/accent ',
      type: 'COLOR',
      description: ' Buttons ',
      values: { m1: { kind: 'color', text: '#00FF0080' }, m2: { kind: 'alias', variableId: brand.id } },
    }
    await LocalTokenWriter.save('r1', draft)

    const created = file.byName('color/accent') as Variable
    expect(created).toBeDefined()
    expect(created.description).toBe('Buttons')
    expect(created.valuesByMode.m1).toEqual({ r: 0, g: 1, b: 0, a: 128 / 255 })
    expect(created.valuesByMode.m2).toEqual({ type: 'VARIABLE_ALIAS', id: brand.id })
    expect(undoSteps).toBe(1)
    expect(messages).toEqual([{ type: 'token-write-done', requestId: 'r1', variableId: created.id }])
    expect(notes).toEqual(['Token created'])
  })

  it("gives a token created on a page that page's scopes", async () => {
    await LocalTokenWriter.save('r6', {
      collectionId: collection.id,
      name: 'radius/md',
      type: 'FLOAT',
      description: '',
      values: { m1: { kind: 'number', text: '8' } },
      preset: 'radius',
      scopes: ['CORNER_RADIUS'],
    })
    expect((file.byName('radius/md') as Variable).scopes).toEqual(['CORNER_RADIUS'])
  })

  it('renames and updates an existing token', async () => {
    const draft: ITokenDraft = {
      variableId: brand.id,
      collectionId: collection.id,
      name: 'color/primary',
      type: 'COLOR',
      description: '',
      values: { m1: { kind: 'color', text: 'rgb(0 0 0)' }, m2: { kind: 'color', text: '#fff' } },
    }
    await LocalTokenWriter.save('r2', draft)
    expect(brand.name).toBe('color/primary')
    expect(brand.valuesByMode.m2).toEqual({ r: 1, g: 1, b: 1, a: 1 })
    expect(notes).toEqual(['Token saved'])
  })

  it('writes numbers, strings and booleans as Figma values', async () => {
    expect(await LocalTokenWriter.figmaValue({ kind: 'number', text: ' 1.5 ' })).toBe(1.5)
    expect(await LocalTokenWriter.figmaValue({ kind: 'string', text: 'Inter' })).toBe('Inter')
    expect(await LocalTokenWriter.figmaValue({ kind: 'boolean', value: true })).toBe(true)
  })

  it('answers with an error when Figma refuses (duplicate name) and makes no undo step', async () => {
    await LocalTokenWriter.save('r3', {
      collectionId: collection.id,
      name: 'color/brand',
      type: 'COLOR',
      description: '',
      values: { m1: { kind: 'color', text: '#000' } },
    })
    expect(undoSteps).toBe(0)
    expect(messages[0]).toMatchObject({ type: 'token-write-error', requestId: 'r3' })
    expect(String(messages[0].message)).toContain('already exists')
  })

  it('deletes a token, and reports a token that is gone', async () => {
    await LocalTokenWriter.remove('r4', brand.id)
    expect(file.byName('color/brand')).toBeUndefined()
    expect(messages).toEqual([{ type: 'token-write-done', requestId: 'r4' }])
    expect(notes).toEqual(['Token deleted'])

    await LocalTokenWriter.remove('r5', 'VariableID:missing')
    expect(messages[1]).toEqual({
      type: 'token-write-error',
      requestId: 'r5',
      message: 'This token is no longer in the file. Refresh and try again.',
    })
  })
})
