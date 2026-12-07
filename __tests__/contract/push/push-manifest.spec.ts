/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it } from 'vitest'
import { clone, formatErrors, validatePushAck, validatePushManifest } from '@tests/helpers/contract-validators'
import ack from '@contract/__fixtures__/push-ack.json'
import manifest from '@contract/__fixtures__/push-manifest.json'
import type { IFigmaPushAck, IFigmaPushManifest, IPushModeValue } from '@contract/index'

describe('Figma push contract (v2)', () => {
  it('manifest fixture conforms to the schema and the shared type', () => {
    const typed = manifest as IFigmaPushManifest
    expect(validatePushManifest(typed), formatErrors(validatePushManifest.errors)).toBe(true)
  })

  it('ack fixture conforms to the schema and the shared type', () => {
    const typed = ack as IFigmaPushAck
    expect(validatePushAck(typed), formatErrors(validatePushAck.errors)).toBe(true)
  })

  it('manifest: alias targets come first and every collection mode has a value', () => {
    const typed = manifest as IFigmaPushManifest
    const order = new Map(typed.variables.map(variable => [variable.tokenId, variable.order]))

    for (const variable of typed.variables) {
      const collection = typed.collections.find(item => item.key === variable.collectionKey)
      expect(collection, `collection ${variable.collectionKey}`).toBeDefined()
      expect(Object.keys(variable.valuesByMode).sort()).toEqual(
        collection!.modes.map(mode => mode.key).sort(),
      )

      for (const value of Object.values(variable.valuesByMode) as IPushModeValue[]) {
        if (value.aliasTokenId) expect(order.get(value.aliasTokenId)!).toBeLessThan(variable.order)
      }
    }
  })

  it('ack: written values are required for created/updated/unchanged', () => {
    const missing = clone(ack) as any
    delete missing.results[0].valuesByMode
    expect(validatePushAck(missing)).toBe(false)

    const aliasWithoutResolved = clone(ack) as any
    delete aliasWithoutResolved.results[1].valuesByMode['1:0'].resolvedValue
    expect(validatePushAck(aliasWithoutResolved)).toBe(false)

    const deletedWithoutId = clone(ack) as any
    delete deletedWithoutId.results[3].figmaVariableId
    expect(validatePushAck(deletedWithoutId)).toBe(false)
  })

  it('ack: schemaVersion must be 2', () => {
    const wrongVersion = clone(ack) as any
    wrongVersion.schemaVersion = 1
    expect(validatePushAck(wrongVersion)).toBe(false)
  })
})
