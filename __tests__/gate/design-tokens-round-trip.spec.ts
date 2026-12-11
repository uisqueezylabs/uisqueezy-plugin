/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import type { IFigmaPushAckV3 } from '@contract/v3'
import { PullCollectorV3, PullLinksWriter } from '@sandbox/pull'
import { ManifestApplierV3, PushReviewerV3 } from '@sandbox/push'
import freelancer from '@tests/fixtures/test-collections/01-freelancer-ilk-import/Value.tokens.json'
import agency from '@tests/fixtures/test-collections/02-ajans-marka-alias/Value.tokens.json'
import dark from '@tests/fixtures/test-collections/03-urun-ekibi-light-dark/Dark.tokens.json'
import light from '@tests/fixtures/test-collections/03-urun-ekibi-light-dark/Light.tokens.json'
import edgeCases from '@tests/fixtures/test-collections/04-sinir-durumlar/Value.tokens.json'
import enterprise from '@tests/fixtures/test-collections/05-kurumsal-buyuk-set/Value.tokens.json'
import before from '@tests/fixtures/test-collections/06-guncelleme-cakisma/1-once.tokens.json'
import after from '@tests/fixtures/test-collections/06-guncelleme-cakisma/2-sonra.tokens.json'
import empty from '@tests/fixtures/test-collections/07-bos-collection/Value.tokens.json'
import {
  formatErrors,
  validatePullPayloadV3,
  validatePushAckV3,
  validatePushManifestV3,
} from '@tests/helpers/contract-validators'
import { DtcgFigma } from '@tests/helpers/dtcg-figma'
import type { FakeFigmaFile } from '@tests/helpers/fake-figma'
import { FakeFigmaStyles } from '@tests/helpers/fake-figma-styles'
import { SimulatedBackendV3 } from '@tests/helpers/simulated-backend-v3'
import { describe, expect, it } from 'vitest'

const PROJECT = '47b1dffa-0341-4ad4-9721-03e21852d264'
const FILE_ID = '9b2e6c1a-4f53-4d0e-9a51-6f3f2b1c7d10'
const PULL_LIMIT_BYTES = 5 * 1024 * 1024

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

/** What a sync must leave alone: everything Figma shows, not plugin data. */
function snapshot(file: FakeFigmaFile): string {
  return JSON.stringify({
    collections: file.collections.map((collection) => ({
      id: collection.id,
      name: collection.name,
      modes: collection.modes,
    })),
    variables: file.variables
      .map((variable) => ({
        id: variable.id,
        name: variable.name,
        type: variable.resolvedType,
        scopes: variable.scopes,
        codeSyntax: variable.codeSyntax,
        description: variable.description,
        hidden: (variable as { hiddenFromPublishing?: boolean }).hiddenFromPublishing === true,
        values: variable.valuesByMode,
      }))
      .sort((a, b) => a.id.localeCompare(b.id)),
  })
}

async function pull(file: FakeFigmaFile, backend: SimulatedBackendV3) {
  const payload = await PullCollectorV3.collect(DtcgFigma.source(file, new FakeFigmaStyles()), {
    uisqueezyFileId: FILE_ID,
    fileKey: null,
    fileName: 'Gate',
  })
  expect(validatePullPayloadV3(payload), formatErrors(validatePullPayloadV3.errors)).toBe(true)
  const bytes = new TextEncoder().encode(JSON.stringify(payload)).length
  const tokenIds = backend.pull(payload)
  PullLinksWriter.write(DtcgFigma.source(file), tokenIds, {})
  return { payload, bytes }
}

async function push(file: FakeFigmaFile, backend: SimulatedBackendV3) {
  const manifest = backend.manifest()
  expect(validatePushManifestV3(manifest), formatErrors(validatePushManifestV3.errors)).toBe(true)
  const styles = new FakeFigmaStyles()
  const { review } = await PushReviewerV3.review(manifest, file, styles)
  const applied = await ManifestApplierV3.apply(manifest, { projectId: PROJECT, api: file, styles, fileKey: null })
  expect(validatePushAckV3(applied.ack), formatErrors(validatePushAckV3.errors)).toBe(true)
  return { manifest, review, applied }
}

const statuses = (ack: IFigmaPushAckV3) =>
  ack.results.reduce<Record<string, number>>((acc, result) => {
    acc[result.status] = (acc[result.status] ?? 0) + 1
    return acc
  }, {})

describe('Design tokens gate: DTCG file → Figma → pull v3 → push v3', () => {
  it.each(SETS)('%s round-trips with no change in Figma', async (name, modes) => {
    const file = DtcgFigma.build(name, modes)
    const backend = new SimulatedBackendV3(PROJECT, FILE_ID)
    const { payload, bytes } = await pull(file, backend)
    const figmaBefore = snapshot(file)

    const { review, applied } = await push(file, backend)

    expect(bytes).toBeLessThan(PULL_LIMIT_BYTES)
    expect(review.conflicts).toEqual([])
    expect(applied.failures).toEqual([])
    expect(applied.created).toBe(0)
    expect(applied.updated).toBe(0)
    expect(applied.unchanged).toBe(payload.variables.length)
    expect(statuses(applied.ack)).toEqual(payload.variables.length ? { unchanged: payload.variables.length } : {})
    expect(snapshot(file)).toBe(figmaBefore)
    console.info(`[gate] ${name}: ${payload.variables.length} variables, pull payload ${(bytes / 1024).toFixed(1)} KiB`)
  })

  it('06: Figma changes since the last sync come up as conflicts, and a new pull settles them', async () => {
    const file = DtcgFigma.build('06-guncelleme-cakisma', [before as Root])
    const backend = new SimulatedBackendV3(PROJECT, FILE_ID)
    await pull(file, backend)
    await push(file, backend)

    const beforeLeaves = new Map(DtcgFigma.leaves(before as Root).map((leaf) => [DtcgFigma.idOf(leaf), leaf]))
    const afterLeaves = DtcgFigma.leaves(after as Root)
    const changedInFigma = afterLeaves
      .filter((leaf) => {
        const old = beforeLeaves.get(DtcgFigma.idOf(leaf))
        return old && JSON.stringify(old.node.$value) !== JSON.stringify(leaf.node.$value)
      })
      .map((leaf) => leaf.name)
    expect(changedInFigma.length).toBeGreaterThan(0)

    DtcgFigma.update(file, file.collections[0] as VariableCollection, after as Root)
    const stale = backend.manifest()
    const { review } = await PushReviewerV3.review(stale, file, new FakeFigmaStyles())
    const conflictNames = review.conflicts.map(
      (item) => afterLeaves.find((leaf) => leaf.name === item.name)?.name ?? item.name,
    )
    expect(new Set(review.conflicts.map((item) => item.tokenId)).size).toBe(review.conflicts.length)
    for (const name of changedInFigma) {
      const leaf = afterLeaves.find((item) => item.name === name)
      const wasName = leaf ? beforeLeaves.get(DtcgFigma.idOf(leaf))?.name : undefined
      expect(conflictNames.includes(name) || (wasName !== undefined && conflictNames.includes(wasName))).toBe(true)
    }

    console.info(
      `[gate] 06: ${changedInFigma.length} values changed in Figma, ${review.conflicts.length} conflicts offered`,
    )
    const skipped = await ManifestApplierV3.apply(stale, { projectId: PROJECT, api: file, fileKey: null })
    expect(skipped.ack.results.filter((result) => result.status === 'skipped_conflict')).toHaveLength(
      review.conflicts.length,
    )

    await pull(file, backend)
    const figmaBefore = snapshot(file)
    const { review: settled, applied } = await push(file, backend)
    expect(settled.conflicts).toEqual([])
    expect(applied.created + applied.updated).toBe(0)
    expect(snapshot(file)).toBe(figmaBefore)
  })
})
