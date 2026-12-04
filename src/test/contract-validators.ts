// -----------------------------------------------------------------
// Copyright (c) 2026 Anystation Inc. All rights reserved.
// See License for license information.
// -----------------------------------------------------------------

/**
 * JSON-schema validators for the Figma contract. Test-only: Ajv is a dev dependency and must not
 * end up in the plugin bundle, so nothing under src/app or src/code.ts may import this file.
 */

import Ajv, { type ErrorObject } from 'ajv'
import pullPayloadSchema from '../contract/pull-payload.schema.json'
import pushAckSchema from '../contract/push-ack.schema.json'
import pushManifestSchema from '../contract/push-manifest.schema.json'

const ajv = new Ajv({ allErrors: true })

export const validatePushManifest = ajv.compile(pushManifestSchema)
export const validatePushAck = ajv.compile(pushAckSchema)
export const validatePullPayload = ajv.compile(pullPayloadSchema)

/** Readable schema errors for test failure messages. */
export function formatErrors(errors: ErrorObject[] | null | undefined): string {
  if (!errors?.length) return ''
  return errors.map(error => `${error.instancePath || '(root)'} ${error.message ?? ''}`.trim()).join('\n')
}

export const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value))
