/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import { FIGMA_PULL_V3_SCHEMA_VERSION, type IFigmaPullPayloadV3 } from '@contract/v3'
import { PullCollectorV3, PullLinksWriter } from '@sandbox/pull'
import freelancer from '@tests/fixtures/test-collections/01-freelancer-ilk-import/Value.tokens.json'
import agency from '@tests/fixtures/test-collections/02-ajans-marka-alias/Value.tokens.json'
import dark from '@tests/fixtures/test-collections/03-urun-ekibi-light-dark/Dark.tokens.json'
import light from '@tests/fixtures/test-collections/03-urun-ekibi-light-dark/Light.tokens.json'
import edgeCases from '@tests/fixtures/test-collections/04-sinir-durumlar/Value.tokens.json'
import enterprise from '@tests/fixtures/test-collections/05-kurumsal-buyuk-set/Value.tokens.json'
import before from '@tests/fixtures/test-collections/06-guncelleme-cakisma/1-once.tokens.json'
import empty from '@tests/fixtures/test-collections/07-bos-collection/Value.tokens.json'
import { formatErrors, validatePushManifestV3 } from '@tests/helpers/contract-validators'
import { DtcgFigma } from '@tests/helpers/dtcg-figma'
import { FakeFigmaStyles } from '@tests/helpers/fake-figma-styles'
import { SimulatedBackendV3 } from '@tests/helpers/simulated-backend-v3'
import { describe, expect, it } from 'vitest'
import { DesignTokensViewMapper, FIGMA_FILE_SOURCE_ID, LocalManifestBuilder } from '@/shared/design-tokens'
import type { IDesignTokensView } from '@/types'

const PROJECT = '47b1dffa-0341-4ad4-9721-03e21852d264'
const FILE_ID = '9b2e6c1a-4f53-4d0e-9a51-6f3f2b1c7d10'

type Root = Record<string, unknown>

const SETS: Array<[string, Root[]]> = [
  ['01-freelancer-ilk-import', [freelancer as Root]],
  ['02-ajans-marka-alias', [agency as Root]],
  ['03-urun-ekibi-light-dark', [light as Root, dark as Root]],
  ['04-sinir-durumlar', [edgeCases as Root]],
  ['05-kurumsal-buyuk-set', [enterprise as Root]],
  ['06-guncelleme-cakisma', [before as Root]],
  ['07-bos-collection', [empty as Root]],
]

/** What the screens show, without ids (UISqueezy ids differ from Figma ids). */
function shown(view: IDesignTokensView) {
  return view.collections.map((collection) => {
    const modeNames = new Map(collection.modes.map((mode) => [mode.id, mode.name]))
    return {
      name: collection.name,
      modes: collection.modes.map((mode) => mode.name),
      variables: collection.variables.map((variable) => ({
        name: variable.name,
        type: variable.type,
        scopes: variable.scopes,
        description: variable.description,
        values: Object.fromEntries(
          Object.entries(variable.values).map(([modeId, value]) => [
            modeNames.get(modeId),
            { kind: value.kind, text: value.text, broken: 'broken' in value ? value.broken : undefined },
          ]),
        ),
      })),
    }
  })
}

const payloadOf = (variables: IFigmaPullPayloadV3['variables'], extra: Partial<IFigmaPullPayloadV3> = {}) =>
  ({
    schemaVersion: FIGMA_PULL_V3_SCHEMA_VERSION,
    file: { key: null, uisqueezyFileId: FILE_ID },
    scope: 'full',
    collections: [
      {
        id: 'C1',
        name: 'Theme',
        defaultModeId: 'M2',
        modes: [
          { id: 'M1', name: 'Dark' },
          { id: 'M2', name: 'Light' },
        ],
      },
    ],
    variables,
    ...extra,
  }) as IFigmaPullPayloadV3

describe('LocalManifestBuilder: the open Figma file as design tokens (no sign-in)', () => {
  it.each(SETS)('%s: shows the same tokens as the UISqueezy view after a pull', async (name, modes) => {
    const file = DtcgFigma.build(name, modes)
    const payload = await PullCollectorV3.collect(DtcgFigma.source(file, new FakeFigmaStyles()), {
      uisqueezyFileId: FILE_ID,
    })

    const manifest = LocalManifestBuilder.fromPull(payload, '2026-12-12T00:00:00.000Z')
    expect(validatePushManifestV3(manifest), formatErrors(validatePushManifestV3.errors)).toBe(true)
    const local = DesignTokensViewMapper.fromManifest(manifest)

    const backend = new SimulatedBackendV3(PROJECT, FILE_ID)
    PullLinksWriter.write(DtcgFigma.source(file), backend.pull(payload), {})
    const remote = DesignTokensViewMapper.fromManifest(backend.manifest())

    expect(local.source).toBe('figma')
    expect(local.projectId).toBe(FIGMA_FILE_SOURCE_ID)
    expect(remote.source).toBe('uisqueezy')
    expect(local.variableCount).toBe(payload.variables.length)
    expect(shown(local)).toEqual(shown(remote))
  })

  it('puts the default mode first and alias targets before the variables that use them', () => {
    const manifest = LocalManifestBuilder.fromPull(
      payloadOf([
        {
          id: 'V2',
          collectionId: 'C1',
          name: 'color/bg',
          resolvedType: 'COLOR',
          scopes: ['ALL_SCOPES'],
          valuesByMode: {
            M1: { alias: 'V1', resolvedValue: { r: 0, g: 0, b: 0, a: 1 } },
            M2: { alias: 'V1', resolvedValue: { r: 0, g: 0, b: 0, a: 1 } },
          },
        },
        {
          id: 'V1',
          collectionId: 'C1',
          name: 'color/black',
          resolvedType: 'COLOR',
          scopes: ['ALL_SCOPES'],
          valuesByMode: { M1: { value: { r: 0, g: 0, b: 0, a: 1 } }, M2: { value: { r: 0, g: 0, b: 0, a: 1 } } },
        },
      ]),
    )

    expect(manifest.collections[0]?.modes.map((mode) => mode.name)).toEqual(['Light', 'Dark'])
    expect(manifest.variables.map((variable) => variable.tokenId)).toEqual(['V1', 'V2'])
    expect(manifest.variables[1]?.valuesByMode.M1).toEqual({
      aliasTokenId: 'V1',
      alias: 'V1',
      resolvedValue: { r: 0, g: 0, b: 0, a: 1 },
    })
  })

  it('keeps the resolved value of aliases to libraries outside the file (not shown as broken)', () => {
    const view = DesignTokensViewMapper.fromPull(
      payloadOf([
        {
          id: 'V1',
          collectionId: 'C1',
          name: 'z-index/modal',
          resolvedType: 'FLOAT',
          scopes: [],
          valuesByMode: {
            M1: { alias: 'VariableID:lib/1', aliasKey: 'abc', resolvedValue: 40 },
            M2: { value: 40 },
          },
        },
      ]),
    )

    const variable = view.collections[0]?.variables[0]
    expect(variable?.values.M1).toEqual({ kind: 'number', text: '40' })
    expect(variable?.tags).toEqual(['z-index'])
  })

  it('binds styles only to variables of this file', () => {
    const manifest = LocalManifestBuilder.fromPull(
      payloadOf(
        [
          {
            id: 'V1',
            collectionId: 'C1',
            name: 'size/body',
            resolvedType: 'FLOAT',
            scopes: ['FONT_SIZE'],
            valuesByMode: { M1: { value: 16 }, M2: { value: 16 } },
          },
        ],
        {
          textStyles: [
            {
              id: 'S:1',
              name: 'Body',
              fontName: { family: 'Inter', style: 'Regular' },
              fontSize: 16,
              lineHeight: { unit: 'AUTO' },
              letterSpacing: { unit: 'PIXELS', value: 0 },
              paragraphSpacing: 0,
              paragraphIndent: 0,
              textCase: 'ORIGINAL',
              textDecoration: 'NONE',
              boundVariables: { fontSize: { id: 'V1' }, fontFamily: { id: 'VariableID:lib/2', key: 'k' } },
            },
          ],
          effectStyles: [],
        },
      ),
    )

    expect(manifest.textStyles[0]?.boundVariables).toEqual({ fontSize: { tokenId: 'V1', figmaVariableId: 'V1' } })
    expect(validatePushManifestV3(manifest), formatErrors(validatePushManifestV3.errors)).toBe(true)
  })
})
