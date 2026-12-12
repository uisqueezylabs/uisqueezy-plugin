/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { ApiError } from '@/api/errors/api.error'
import type { IErrorEnvelope } from '@/api/http/interfaces/envelope'
import { CURRENT } from '@/i18n/i18n'

/**
 * Turns an error response into an `ApiError` with the message the plugin shows. The root
 * `message` of an error envelope is only the code; the text to show is `data.message`.
 */
export class ApiErrorFactory {
  static async fromResponse(res: Response): Promise<ApiError> {
    const text = await res.text().catch(() => '')
    const envelope = ApiErrorFactory.parseBody(text)
    return new ApiError(res.status, ApiErrorFactory.describe(res.status, envelope), envelope.code, envelope.message)
  }

  static parseBody(text: string): IErrorEnvelope {
    if (!text) return {}
    try {
      const parsed = JSON.parse(text) as Record<string, unknown>
      const data = parsed?.data
      if (data && typeof data === 'object') {
        const envelope = data as Record<string, unknown>
        const result: IErrorEnvelope = {
          code: ApiErrorFactory.pickText(envelope.code),
          message: ApiErrorFactory.pickText(envelope.message) ?? ApiErrorFactory.pickText(parsed.error),
        }
        const required = ApiErrorFactory.pickNumber(envelope.required)
        const balance = ApiErrorFactory.pickNumber(envelope.balance)
        if (required !== undefined) result.required = required
        if (balance !== undefined) result.balance = balance
        return result
      }
      return {
        code: ApiErrorFactory.pickText(parsed?.code),
        message:
          ApiErrorFactory.pickText(data) ??
          ApiErrorFactory.pickText(parsed?.message) ??
          ApiErrorFactory.pickText(parsed?.error),
      }
    } catch {
      return text.length <= 200 && !text.trim().startsWith('<') ? { message: text.trim() } : {}
    }
  }

  /** Turns status + envelope into the message the plugin shows. */
  static describe(status: number, envelope: IErrorEnvelope): string {
    const { code, message } = envelope

    if (status === 402 || code === 'INSUFFICIENT_CREDITS') return ApiErrorFactory.creditMessage(envelope)
    if (status === 429 || code === 'RATE_LIMITED') return CURRENT.t('messages.api.rateLimited')
    if (status === 413) {
      return CURRENT.t('messages.api.tooLarge')
    }
    if (code === 'DESIGN_TOKENS_ENABLED') {
      return CURRENT.t('messages.api.designTokensEnabled')
    }
    if (code === 'STORE_NOT_ENABLED') {
      return CURRENT.t('messages.api.storeNotEnabled')
    }
    if (code === 'INVALID_ID') return CURRENT.t('messages.api.invalidId')
    if (status === 403) return message || CURRENT.t('messages.api.forbidden')
    if (status === 404) return message || CURRENT.t('messages.api.notFound')
    if (status >= 500) return CURRENT.t('messages.api.server')
    return message || CURRENT.t('messages.api.failed', { status })
  }

  private static creditMessage({ required, balance }: IErrorEnvelope): string {
    if (required !== undefined && balance !== undefined) {
      return CURRENT.t('messages.api.creditsNeeded', { required, balance })
    }
    return CURRENT.t('messages.api.credits')
  }

  private static pickNumber(value: unknown): number | undefined {
    return typeof value === 'number' && Number.isFinite(value) ? value : undefined
  }

  private static pickText(value: unknown): string | undefined {
    if (typeof value === 'string' && value.trim()) return value.trim()
    if (Array.isArray(value)) {
      const parts = value.filter((item): item is string => typeof item === 'string' && item.trim() !== '')
      return parts.length ? parts.join(', ') : undefined
    }
    return undefined
  }
}
