/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { describe, expect, it } from 'vitest'
import { ApiError } from '@/api/errors'
import { ApiErrorFactory } from '@/api/http/api-error.factory'

describe('ApiErrorFactory', () => {
  it('takes the message from data.message, not the root code', () => {
    const body = JSON.stringify({
      statusCode: 403,
      success: false,
      message: 'FORBIDDEN',
      data: { code: 'FORBIDDEN', message: 'Yetki yok' },
    })
    expect(ApiErrorFactory.parseBody(body)).toEqual({ code: 'FORBIDDEN', message: 'Yetki yok' })
  })

  it('understands framework errors and validation arrays', () => {
    expect(
      ApiErrorFactory.parseBody(
        JSON.stringify({ statusCode: 400, message: ['a is empty', 'b is empty'], error: 'Bad Request' }),
      ),
    ).toEqual({ code: undefined, message: 'a is empty, b is empty' })
    expect(ApiErrorFactory.parseBody('<html>Bad gateway</html>')).toEqual({})
    expect(ApiErrorFactory.parseBody('')).toEqual({})
  })

  it('reads required and balance from a 402 body instead of the text', () => {
    const body = JSON.stringify({
      statusCode: 402,
      success: false,
      message: 'Insufficient credits. Required: 10, available: 3',
      data: {
        code: 'INSUFFICIENT_CREDITS',
        message: 'Insufficient credits. Required: 10, available: 3',
        required: 10,
        balance: 3,
      },
    })
    const envelope = ApiErrorFactory.parseBody(body)
    expect(envelope).toMatchObject({ code: 'INSUFFICIENT_CREDITS', required: 10, balance: 3 })
    expect(ApiErrorFactory.describe(402, envelope)).toMatch(/^Not enough credits: this action needs 10, you have 3\./)
  })

  it('falls back to a generic credit message without required and balance', () => {
    expect(ApiErrorFactory.describe(402, { code: 'INSUFFICIENT_CREDITS' })).toMatch(
      /^Not enough credits for this action/,
    )
  })

  it('explains the design tokens model conflicts (409) instead of the raw server text', () => {
    expect(ApiErrorFactory.describe(409, { code: 'DESIGN_TOKENS_ENABLED', message: 'eski uçlar yazamaz' })).toMatch(
      /^This project now uses the UISqueezy design tokens model\. Update the UISqueezy plugin/,
    )
    expect(ApiErrorFactory.describe(409, { code: 'STORE_NOT_ENABLED' })).toMatch(
      /^This project is not on the UISqueezy design tokens model yet\./,
    )
  })

  it('builds an ApiError from a response with the shown message and the server fields', async () => {
    const res = new Response(
      JSON.stringify({
        statusCode: 404,
        success: false,
        message: 'NOT_FOUND',
        data: { code: 'NOT_FOUND', message: 'Project missing' },
      }),
      { status: 404 },
    )
    const error = await ApiErrorFactory.fromResponse(res)
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({
      status: 404,
      code: 'NOT_FOUND',
      message: 'Project missing',
      serverMessage: 'Project missing',
    })
  })
})
