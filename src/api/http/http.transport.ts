/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { NetworkError } from '@/api/errors/network.error'
import type { IHttpTransportOptions, ISendOptions } from '@/api/http/interfaces/transport'

const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/**
 * Sends one HTTP request to the API: JSON body, default headers, timeout and 429 retries.
 * Knows nothing about tokens; `ApiClient` adds the auth headers.
 * Requests without a body send no content-type (the backend answers 400 to an empty JSON body).
 */
export class HttpTransport {
  static readonly DEFAULT_TIMEOUT_MS = 30_000
  static readonly RATE_LIMIT_RETRIES = 2
  static readonly MAX_RETRY_AFTER_MS = 5_000

  private readonly baseUrl: string
  private readonly fetchImpl: typeof fetch
  private readonly sleep: (ms: number) => Promise<void>
  private readonly defaultTimeout: number
  private readonly defaultHeaders: Record<string, string>

  constructor(options: IHttpTransportOptions) {
    this.baseUrl = options.baseUrl.replace(/\/+$/, '')
    this.fetchImpl = options.fetch ?? ((input, init) => fetch(input, init))
    this.sleep = options.sleep ?? defaultSleep
    this.defaultTimeout = options.timeoutMs ?? HttpTransport.DEFAULT_TIMEOUT_MS
    this.defaultHeaders = options.headers ?? {}
  }

  /** One request, no retry. Throws `NetworkError` when no answer arrives in time. */
  async send(path: string, request: ISendOptions = {}): Promise<Response> {
    const headers: Record<string, string> = { ...this.defaultHeaders, ...(request.headers || {}) }
    let body: string | undefined

    if (request.body !== undefined) {
      headers['Content-Type'] = 'application/json'
      body = JSON.stringify(request.body)
    }

    return HttpTransport.withTimeout(
      () => this.fetchImpl(`${this.baseUrl}${path}`, { method: request.method || 'GET', headers, body }),
      request.timeoutMs ?? this.defaultTimeout,
    )
  }

  /** Like `send`, but waits and sends again after a 429 unless `retryOnRateLimit` is false. */
  async sendWithRateLimit(path: string, request: ISendOptions = {}): Promise<Response> {
    const retries = request.retryOnRateLimit === false ? 0 : HttpTransport.RATE_LIMIT_RETRIES
    for (let attempt = 0; ; attempt++) {
      const res = await this.send(path, request)
      if (res.status !== 429 || attempt >= retries) return res
      await this.sleep(HttpTransport.retryAfterMs(res, attempt))
    }
  }

  /** Figma's fetch has no AbortController, so a timed out request is only abandoned. */
  static async withTimeout<T>(start: () => Promise<T>, timeoutMs: number): Promise<T> {
    let timer: ReturnType<typeof setTimeout> | undefined
    try {
      return await Promise.race([
        start(),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new NetworkError(undefined, 'timeout')), timeoutMs)
        }),
      ])
    } catch (error) {
      if (error instanceof NetworkError) throw error
      throw new NetworkError(undefined, error)
    } finally {
      if (timer !== undefined) clearTimeout(timer)
    }
  }

  private static retryAfterMs(res: Response, attempt: number): number {
    let header: string | null = null
    try {
      header = res.headers?.get?.('retry-after') ?? null
    } catch {
      header = null
    }
    const seconds = header ? Number(header) : NaN
    const wait = Number.isFinite(seconds) && seconds >= 0 ? seconds * 1000 : 1000 * (attempt + 1)
    return Math.min(wait, HttpTransport.MAX_RETRY_AFTER_MS)
  }
}
