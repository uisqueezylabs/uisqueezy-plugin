/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

/** Test doubles for the API client: an in-memory session store and a scripted fetch. */

import type { ISessionStore } from '@/api/types'
import type { IPluginSession } from '@/types'

export const API = 'https://api.test/api/v1'

export function jwt(payload: Record<string, unknown>): string {
  const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url')
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.signature`
}

/** Access token that expires `inMs` after `now`. */
export function accessToken(id: string, now: number, inMs = 15 * 60 * 1000): string {
  return jwt({ sub: 'user-1', jti: id, typ: 'access', exp: Math.floor((now + inMs) / 1000) })
}

export function session(overrides: Partial<IPluginSession> = {}): IPluginSession {
  return {
    accessToken: 'access-1',
    refreshToken: 'refresh-1',
    user: { id: 'user-1', email: 'user@test.dev', organizationId: 'org-1' },
    ...overrides,
  }
}

export class MemoryStore implements ISessionStore {
  writes: IPluginSession[] = []
  cleared = 0

  constructor(public value: IPluginSession | null = null) {}

  async read() {
    return this.value ? { ...this.value } : null
  }

  async write(next: IPluginSession) {
    this.writes.push(next)
    this.value = { ...next }
  }

  async clear() {
    this.cleared++
    this.value = null
  }
}

export function envelope(data: unknown, status = 200): Response {
  return new Response(JSON.stringify({ statusCode: status, success: true, message: 'OK', data }), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

export function errorEnvelope(
  status: number,
  code: string,
  message: string,
  headers: Record<string, string> = {},
  extra: Record<string, unknown> = {},
): Response {
  return new Response(
    JSON.stringify({ statusCode: status, success: false, message: code, data: { code, message, ...extra } }),
    { status, headers: { 'content-type': 'application/json', ...headers } },
  )
}

/** Refresh answer exactly as the backend sends it: tokens under data.data. */
export function refreshResponse(access: string, refresh: string): Response {
  return envelope({ data: { accessToken: access, refreshToken: refresh, idToken: 'id-token' } }, 201)
}

export interface IRecordedCall {
  url: string
  path: string
  method: string
  headers: Record<string, string>
  body?: string
}

type Handler = (call: IRecordedCall) => Response | Promise<Response>

/** fetch double: routes by "METHOD /path" and records every call. */
export function scriptedFetch(routes: Record<string, Handler | Handler[]>) {
  const calls: IRecordedCall[] = []
  const queues = new Map<string, Handler[]>()
  for (const [key, value] of Object.entries(routes)) {
    queues.set(key, Array.isArray(value) ? [...value] : [value])
  }

  const fetchImpl = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const url = String(input)
    const path = url.startsWith(API) ? url.slice(API.length) : url
    const call: IRecordedCall = {
      url,
      path,
      method: init.method || 'GET',
      headers: { ...(init.headers as Record<string, string> | undefined) },
      body: typeof init.body === 'string' ? init.body : undefined,
    }
    calls.push(call)

    const key = `${call.method} ${path}`
    const queue = queues.get(key)
    if (!queue?.length) throw new Error(`Unexpected request: ${key}`)
    // The last handler stays for repeated calls.
    const handler = queue.length > 1 ? queue.shift()! : queue[0]
    return handler(call)
  }) as typeof fetch

  return {
    fetch: fetchImpl,
    calls,
    count: (key: string) => calls.filter((c) => `${c.method} ${c.path}` === key).length,
  }
}
