/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/// <reference types="@figma/plugin-typings" />

import type { IFigmaPullPayloadV3 } from '@contract/v3'
import { PullCollectorV3 } from '@sandbox/pull'
import freelancer from '@tests/fixtures/test-collections/01-freelancer-ilk-import/Value.tokens.json'
import agency from '@tests/fixtures/test-collections/02-ajans-marka-alias/Value.tokens.json'
import dark from '@tests/fixtures/test-collections/03-urun-ekibi-light-dark/Dark.tokens.json'
import light from '@tests/fixtures/test-collections/03-urun-ekibi-light-dark/Light.tokens.json'
import edgeCases from '@tests/fixtures/test-collections/04-sinir-durumlar/Value.tokens.json'
import enterprise from '@tests/fixtures/test-collections/05-kurumsal-buyuk-set/Value.tokens.json'
import before from '@tests/fixtures/test-collections/06-guncelleme-cakisma/1-once.tokens.json'
import empty from '@tests/fixtures/test-collections/07-bos-collection/Value.tokens.json'
import { DtcgFigma } from './dtcg-figma'
import { FakeFigmaFile } from './fake-figma'
import { FakeFigmaStyles } from './fake-figma-styles'

type Root = Record<string, unknown>

export const EXPORT_FILE_ID = '9b2e6c1a-4f53-4d0e-9a51-6f3f2b1c7d10'

/** Name of the file every export set stands for (the header of the generated files). */
export const EXPORT_FILE_NAME = 'Test file'

const alias = (variable: Variable | undefined): VariableAlias => ({
  type: 'VARIABLE_ALIAS',
  id: (variable as Variable).id,
})

/** 01 with text and effect styles, some fields bound to its variables. */
function withStyles(): { file: FakeFigmaFile; styles: FakeFigmaStyles } {
  const file = DtcgFigma.build('01-freelancer-ilk-import', [freelancer as Root])
  const styles = new FakeFigmaStyles()
  const body = styles.addText('text/body', {
    fontName: { family: 'Inter', style: 'Regular' },
    fontSize: 16,
    lineHeight: { unit: 'PIXELS', value: 24 },
    letterSpacing: { unit: 'PERCENT', value: 0 },
  })
  ;(body as unknown as { boundVariables: Record<string, VariableAlias> }).boundVariables = {
    fontSize: alias(file.byName('font-size/body')),
    fontFamily: alias(file.byName('font-family/base')),
  }
  styles.addText('text/heading', {
    fontName: { family: 'Inter', style: 'Bold' },
    fontSize: 32,
    lineHeight: { unit: 'PERCENT', value: 120 },
    letterSpacing: { unit: 'PIXELS', value: -0.5 },
    textCase: 'UPPER',
  })
  styles.addText('text/caption', {
    fontName: { family: 'Roboto Mono', style: 'Medium Italic' },
    fontSize: 12,
    lineHeight: { unit: 'AUTO' },
  })
  styles.addEffect('shadow/sm', [
    {
      type: 'DROP_SHADOW',
      color: { r: 0, g: 0, b: 0, a: 0.1 },
      offset: { x: 0, y: 1 },
      radius: 2,
      spread: 0,
      visible: true,
      blendMode: 'NORMAL',
    } as DropShadowEffect,
  ])
  styles.addEffect('shadow/lg', [
    {
      type: 'DROP_SHADOW',
      color: { r: 0, g: 0, b: 0, a: 0.1 },
      offset: { x: 0, y: 10 },
      radius: 15,
      spread: -3,
      visible: true,
      blendMode: 'NORMAL',
    } as DropShadowEffect,
    {
      type: 'INNER_SHADOW',
      color: { r: 1, g: 1, b: 1, a: 0.5 },
      offset: { x: 0, y: 1 },
      radius: 0,
      spread: 0,
      visible: true,
      blendMode: 'NORMAL',
      boundVariables: { color: alias(file.byName('color/primary')) },
    } as InnerShadowEffect,
  ])
  styles.addEffect('blur/glass', [{ type: 'BACKGROUND_BLUR', radius: 8, visible: true } as BlurEffect])
  return { file, styles }
}

/** 02 (one mode) and 03 (Light and Dark) as two collections of one file. */
function twoCollections(): FakeFigmaFile {
  const file = new FakeFigmaFile()
  DtcgFigma.build('Brand', [agency as Root], file)
  DtcgFigma.build('Theme', [light as Root, dark as Root], file)
  return file
}

interface IExportSet {
  name: string
  build: () => { file: FakeFigmaFile; styles?: FakeFigmaStyles }
}

/** The test collections (01–07) and two more for styles and several collections. */
export const EXPORT_SETS: readonly IExportSet[] = [
  { name: '01-freelancer-ilk-import', build: () => ({ file: DtcgFigma.build('Tokens', [freelancer as Root]) }) },
  { name: '02-ajans-marka-alias', build: () => ({ file: DtcgFigma.build('Tokens', [agency as Root]) }) },
  {
    name: '03-urun-ekibi-light-dark',
    build: () => ({ file: DtcgFigma.build('Theme', [light as Root, dark as Root]) }),
  },
  { name: '04-sinir-durumlar', build: () => ({ file: DtcgFigma.build('Tokens', [edgeCases as Root]) }) },
  { name: '05-kurumsal-buyuk-set', build: () => ({ file: DtcgFigma.build('Tokens', [enterprise as Root]) }) },
  { name: '06-guncelleme-cakisma', build: () => ({ file: DtcgFigma.build('Tokens', [before as Root]) }) },
  { name: '07-bos-collection', build: () => ({ file: DtcgFigma.build('Tokens', [empty as Root]) }) },
  { name: '08-styles', build: withStyles },
  { name: '09-two-collections', build: () => ({ file: twoCollections() }) },
]

/** What the plugin reads from the set's Figma file. */
export async function exportSetPayload(set: IExportSet): Promise<IFigmaPullPayloadV3> {
  const { file, styles } = set.build()
  return PullCollectorV3.collect(DtcgFigma.source(file, styles ?? new FakeFigmaStyles()), {
    uisqueezyFileId: EXPORT_FILE_ID,
  })
}
