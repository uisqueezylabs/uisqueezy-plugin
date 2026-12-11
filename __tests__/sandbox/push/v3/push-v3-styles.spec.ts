/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import manifestFixture from '@contract/__fixtures__/push-manifest-v3.json'
import type { IFigmaPushManifestV3 } from '@contract/v3'
import { PLUGIN_DATA_KEYS } from '@sandbox/figma'
import { ManifestApplierV3, PushReviewerV3 } from '@sandbox/push'
import { clone, formatErrors, validatePushAckV3 } from '@tests/helpers/contract-validators'
import { FakeFigmaFile } from '@tests/helpers/fake-figma'
import { FakeFigmaStyles } from '@tests/helpers/fake-figma-styles'
import { describe, expect, it } from 'vitest'

const PROJECT = '47b1dffa-0341-4ad4-9721-03e21852d264'
const HEADING = '5d1e0000-0000-4000-8000-000000000001'
const ELEVATION = '5d1e0000-0000-4000-8000-000000000002'
const DELETED = '5d1e0000-0000-4000-8000-000000000099'

const manifest = () => clone(manifestFixture) as unknown as IFigmaPushManifestV3

function linkedFile() {
  const file = new FakeFigmaFile()
  const theme = file.addCollection('Theme', [['1:0', 'Light']], 'VariableCollectionId:1:2')
  file.addVariable(
    'color/brand/500',
    theme,
    'COLOR',
    { '1:0': { r: 0.3882, g: 0.4, b: 0.9451, a: 1 } },
    'VariableID:1:10',
  )
  return file
}

/** Styles as the backend last saw them: Heading/H1 at 30px and an effect style deleted in UISqueezy. */
function linkedStyles(headingSize = 30, missingFonts: string[] = []) {
  const styles = new FakeFigmaStyles(missingFonts)
  styles.addText(
    'Heading/H1',
    {
      fontName: { family: 'Inter', style: 'Semi Bold' },
      fontSize: headingSize,
      lineHeight: { unit: 'PERCENT', value: 120 },
      letterSpacing: { unit: 'PIXELS', value: -0.5 },
    },
    'S:aa11,1:5',
  )
  styles.addEffect('Old/shadow', [], 'S:ee55,1:9')
  return styles
}

const styleStatus = (ack: { styleResults?: Array<{ status: string; styleId: string }> }, styleId: string) =>
  ack.styleResults?.find((result) => result.styleId === styleId)?.status

describe('ManifestApplierV3 styles', () => {
  it('updates the text style, creates the effect style, binds variables and returns a valid ack', async () => {
    const file = linkedFile()
    const styles = linkedStyles()
    const result = await ManifestApplierV3.apply(manifest(), { projectId: PROJECT, api: file, styles, fileKey: null })

    expect(result.failures).toEqual([])
    expect(validatePushAckV3(result.ack), formatErrors(validatePushAckV3.errors)).toBe(true)

    const heading = styles.textStyles.find((style) => style.name === 'Heading/H1')
    expect(heading?.fontSize).toBe(32)
    expect(heading?.getPluginData(PLUGIN_DATA_KEYS.styleId)).toBe(HEADING)
    const gutter = file.byName('space/gutter')
    expect((heading?.boundVariables as Record<string, { id: string }> | undefined)?.fontSize?.id).toBe(gutter?.id)
    expect(styles.loadedFonts).toContain('Inter Semi Bold')

    const elevation = styles.effectStyles.find((style) => style.name === 'Elevation/2')
    expect(elevation?.effects).toHaveLength(2)
    const shadow = elevation?.effects[0] as DropShadowEffect & { boundVariables?: Record<string, { id: string }> }
    expect(shadow.boundVariables?.color?.id).toBe('VariableID:1:10')
    expect(elevation?.effects[1]?.type).toBe('NOISE')

    expect(styleStatus(result.ack, HEADING)).toBe('updated')
    expect(styleStatus(result.ack, ELEVATION)).toBe('created')
    expect(styles.effectStyles.some((style) => style.id === 'S:ee55,1:9')).toBe(true)
    expect(styleStatus(result.ack, DELETED)).toBeUndefined()
  })

  it('skips a style Figma changed since the last sync unless the user overwrites it', async () => {
    const skipped = await ManifestApplierV3.apply(manifest(), {
      projectId: PROJECT,
      api: linkedFile(),
      styles: linkedStyles(28),
      fileKey: null,
    })
    expect(styleStatus(skipped.ack, HEADING)).toBe('skipped_conflict')
    expect(skipped.conflicts.map((item) => item.tokenId)).toContain(HEADING)

    const styles = linkedStyles(28)
    const overwritten = await ManifestApplierV3.apply(manifest(), {
      projectId: PROJECT,
      api: linkedFile(),
      styles,
      fileKey: null,
      overwriteTokenIds: new Set([HEADING]),
    })
    expect(styleStatus(overwritten.ack, HEADING)).toBe('updated')
    expect(styles.textStyles.find((style) => style.name === 'Heading/H1')?.fontSize).toBe(32)
  })

  it('fails a text style whose font is not available', async () => {
    const result = await ManifestApplierV3.apply(manifest(), {
      projectId: PROJECT,
      api: linkedFile(),
      styles: linkedStyles(30, ['Inter Semi Bold']),
      fileKey: null,
    })
    expect(styleStatus(result.ack, HEADING)).toBe('failed')
    expect(result.failures.find((item) => item.tokenId === HEADING)?.error).toContain('Inter Semi Bold')
    expect(validatePushAckV3(result.ack), formatErrors(validatePushAckV3.errors)).toBe(true)
  })

  it('removes a style deleted in UISqueezy only on request', async () => {
    const styles = linkedStyles()
    const result = await ManifestApplierV3.apply(manifest(), {
      projectId: PROJECT,
      api: linkedFile(),
      styles,
      fileKey: null,
      deleteStyleIds: new Set(['S:ee55,1:9']),
    })
    expect(styles.effectStyles.some((style) => style.id === 'S:ee55,1:9')).toBe(false)
    expect(styleStatus(result.ack, DELETED)).toBe('deleted')
  })

  it('leaves styles alone without a style API', async () => {
    const result = await ManifestApplierV3.apply(manifest(), { projectId: PROJECT, api: linkedFile(), fileKey: null })
    expect(result.ack.styleResults).toBeUndefined()
  })
})

describe('PushReviewerV3 styles', () => {
  it('lists changed styles as conflicts and missing deleted styles as gone', async () => {
    const styles = new FakeFigmaStyles()
    styles.addText('Heading/H1', { fontName: { family: 'Inter', style: 'Semi Bold' }, fontSize: 28 }, 'S:aa11,1:5')
    const { review, goneStyleIds } = await PushReviewerV3.review(manifest(), linkedFile(), styles)
    expect(review.conflicts.map((item) => item.tokenId)).toContain(HEADING)
    expect(goneStyleIds).toEqual(['S:ee55,1:9'])
  })
})

describe('PushReviewerV3 style deletions', () => {
  it('offers styles deleted in UISqueezy that are still in the file', async () => {
    const { review, goneStyleIds } = await PushReviewerV3.review(manifest(), linkedFile(), linkedStyles())
    expect(goneStyleIds).toEqual([])
    expect(review.deletions).toContainEqual(
      expect.objectContaining({ figmaVariableId: 'S:ee55,1:9', name: 'Old/shadow', collectionName: 'Effect styles' }),
    )
  })
})
