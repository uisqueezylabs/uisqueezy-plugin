/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it } from 'vitest'
import {
  clone,
  formatErrors,
  validatePullPayloadV3,
  validatePushAckV3,
  validatePushManifestV3,
} from '@tests/helpers/contract-validators'
import pullV2 from '@contract/__fixtures__/pull-v2.json'
import pullV3 from '@contract/__fixtures__/pull-v3.json'
import pushManifestV2 from '@contract/__fixtures__/push-manifest.json'
import pushAckV3 from '@contract/__fixtures__/push-ack-v3.json'
import pushManifestV3 from '@contract/__fixtures__/push-manifest-v3.json'
import pullV3Schema from '@contract/v3/pull-payload-v3.schema.json'
import pushManifestV3Schema from '@contract/v3/push-manifest-v3.schema.json'
import {
  type IFigmaPullPayloadV3,
  type IFigmaPushAckV3,
  type IFigmaPushManifestV3,
  isV3Payload,
  VARIABLE_SCOPES,
} from '@contract/v3'

describe('Figma pull payload v3 contract', () => {
  it('the fixture conforms to the schema and the shared type', () => {
    const payload = pullV3 as unknown as IFigmaPullPayloadV3
    expect(validatePullPayloadV3(payload), formatErrors(validatePullPayloadV3.errors)).toBe(true)
    expect(isV3Payload(payload)).toBe(true)
  })

  it('v2 payloads are not v3', () => {
    expect(isV3Payload(pullV2)).toBe(false)
    expect(validatePullPayloadV3(pullV2)).toBe(false)
  })

  it('scopes match the design tokens contract', () => {
    expect(pullV3Schema.definitions.scope.enum).toEqual([...VARIABLE_SCOPES])
  })

  it('the file identity is required and must be a UUID', () => {
    const payload = clone(pullV3) as any
    delete payload.file.uisqueezyFileId
    expect(validatePullPayloadV3(payload)).toBe(false)
    payload.file.uisqueezyFileId = 'not-a-uuid'
    expect(validatePullPayloadV3(payload)).toBe(false)
  })

  it('colors are Figma RGBA with 0–1 channels', () => {
    const payload = clone(pullV3) as any
    payload.variables[0].valuesByMode['1:0'].value = { r: 99, g: 102, b: 241, a: 1 }
    expect(validatePullPayloadV3(payload)).toBe(false)
  })

  it('an alias needs its resolvedValue', () => {
    const payload = clone(pullV3) as any
    delete payload.variables[1].valuesByMode['1:0'].resolvedValue
    expect(validatePullPayloadV3(payload)).toBe(false)
  })
})

describe('Figma push v3 contract', () => {
  it('fixtures conform to the schemas and the shared types', () => {
    const manifest = pushManifestV3 as unknown as IFigmaPushManifestV3
    const ack = pushAckV3 as unknown as IFigmaPushAckV3
    expect(validatePushManifestV3(manifest), formatErrors(validatePushManifestV3.errors)).toBe(true)
    expect(validatePushAckV3(ack), formatErrors(validatePushAckV3.errors)).toBe(true)
  })

  it('scopes match the design tokens contract; v2 manifests are not v3', () => {
    expect(pushManifestV3Schema.definitions.scope.enum).toEqual([...VARIABLE_SCOPES])
    expect(validatePushManifestV3(pushManifestV2)).toBe(false)
  })

  it('the ack names its file and maps every mode', () => {
    const noFile = clone(pushAckV3) as any
    delete noFile.file
    expect(validatePushAckV3(noFile)).toBe(false)

    const noModes = clone(pushAckV3) as any
    noModes.collections[0].modes = {}
    expect(validatePushAckV3(noModes)).toBe(false)
  })
})
