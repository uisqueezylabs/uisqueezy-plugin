/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/**
 * JSON-schema validators for the Figma contract. Test-only: Ajv is a dev dependency and must not
 * end up in the plugin bundle, so nothing under src/ or plugin/ may import this file.
 */

import pullPayloadSchema from '@contract/pull/pull-payload.schema.json'
import pushAckSchema from '@contract/push/push-ack.schema.json'
import pushManifestSchema from '@contract/push/push-manifest.schema.json'
import pullPayloadV3Schema from '@contract/v3/pull-payload-v3.schema.json'
import pushAckV3Schema from '@contract/v3/push-ack-v3.schema.json'
import pushManifestV3Schema from '@contract/v3/push-manifest-v3.schema.json'
import Ajv, { type ErrorObject } from 'ajv'

const ajv = new Ajv({ allErrors: true })

export const validatePushManifest = ajv.compile(pushManifestSchema)
export const validatePushAck = ajv.compile(pushAckSchema)
export const validatePullPayload = ajv.compile(pullPayloadSchema)

const ajvV3 = new Ajv({ allErrors: true, strictTypes: false })

export const validatePullPayloadV3 = ajvV3.compile(pullPayloadV3Schema)
export const validatePushManifestV3 = ajvV3.compile(pushManifestV3Schema)
export const validatePushAckV3 = ajvV3.compile(pushAckV3Schema)

/** Readable schema errors for test failure messages. */
export function formatErrors(errors: ErrorObject[] | null | undefined): string {
  if (!errors?.length) return ''
  return errors.map((error) => `${error.instancePath || '(root)'} ${error.message ?? ''}`.trim()).join('\n')
}

export const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value))
