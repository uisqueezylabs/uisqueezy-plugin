/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it } from 'vitest'
import { clone, formatErrors, validatePullPayload } from '@tests/helpers/contract-validators'
import v1 from '@contract/__fixtures__/pull-v1.json'
import v2 from '@contract/__fixtures__/pull-v2.json'
import { type IFigmaPullPayload, isV2Payload } from '@contract/index'

describe('Figma pull payload contract', () => {
  it.each([
    ['v1', v1],
    ['v2', v2],
  ])('%s fixture conforms to the schema and the shared type', (_name, fixture) => {
    const payload = fixture as IFigmaPullPayload
    expect(validatePullPayload(payload), formatErrors(validatePullPayload.errors)).toBe(true)
  })

  it('v2 requires collections and Figma identities on every item', () => {
    const withoutCollections = clone(v2) as any
    delete withoutCollections.collections
    expect(validatePullPayload(withoutCollections)).toBe(false)

    const withoutId = clone(v2) as any
    delete withoutId.spacing[0].figmaVariableId
    expect(validatePullPayload(withoutId)).toBe(false)
  })

  it('an alias needs its resolvedValue (fallback when the target is not linked)', () => {
    const payload = clone(v2) as any
    delete payload.spacing[1].valuesByMode['2:0'].resolvedValue
    expect(validatePullPayload(payload)).toBe(false)
  })

  it('v1 payloads stay valid without any Figma fields', () => {
    expect(isV2Payload(v1 as IFigmaPullPayload)).toBe(false)
    expect(isV2Payload(v2 as IFigmaPullPayload)).toBe(true)
  })
})
