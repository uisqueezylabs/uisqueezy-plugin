// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

import { describe, expect, it } from 'vitest'
import { clone, formatErrors, validatePullPayload } from '../test/contract-validators'
import v1 from './__fixtures__/pull-v1.json'
import v2 from './__fixtures__/pull-v2.json'
import { type FigmaPullPayload, isV2Payload } from './index'

describe('Figma pull payload contract', () => {
  it.each([
    ['v1', v1],
    ['v2', v2],
  ])('%s fixture conforms to the schema and the shared type', (_name, fixture) => {
    const payload = fixture as FigmaPullPayload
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
    expect(isV2Payload(v1 as FigmaPullPayload)).toBe(false)
    expect(isV2Payload(v2 as FigmaPullPayload)).toBe(true)
  })
})
