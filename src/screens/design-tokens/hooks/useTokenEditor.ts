/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { PresetKey } from '@contract/v3'
import { useRef, useState } from 'react'
import { usePluginMessage } from '@/hooks/usePluginMessage'
import { useI18n } from '@/i18n'
import { TokenDraft } from '@/shared/design-tokens/token.draft'
import type {
  IDesignTokenCollectionView,
  IDesignTokensView,
  IDesignTokenVariableView,
  ITokenDraft,
  TokenDraftErrors,
} from '@/types'
import { postToPlugin } from '@/utils'

type Busy = 'saving' | 'deleting' | null

export interface ITokenEditor {
  draft: ITokenDraft | null
  isNew: boolean
  busy: Busy
  /** Field errors, shown once the user tried to save. */
  errors: TokenDraftErrors
  /** Error from Figma (the sandbox), shown above the footer. */
  failure: string | null
  confirmingDelete: boolean
  /** UISqueezy refused the delete because other tokens reference it: ask to delete anyway. */
  referenced: boolean
  canSave: boolean
  /** `preset`: the token page it is created on (type, scopes and tags of that page). */
  openNew: (collection: IDesignTokenCollectionView, preset?: PresetKey | null) => void
  openEdit: (variable: IDesignTokenVariableView) => void
  close: () => void
  update: (draft: ITokenDraft) => void
  save: () => void
  askDelete: (asking: boolean) => void
  remove: (detachReference?: boolean) => void
}

/**
 * The token editor: a draft of a new or existing token, saved or deleted by the sandbox in the open
 * Figma file, or in the linked UISqueezy project when `projectId` is set. `onDone` reloads the view.
 */
export function useTokenEditor(
  view: IDesignTokensView | null,
  onDone: () => void,
  projectId: string | null = null,
): ITokenEditor {
  const i18n = useI18n()
  const [draft, setDraft] = useState<ITokenDraft | null>(null)
  const [initial, setInitial] = useState<ITokenDraft | null>(null)
  const [busy, setBusy] = useState<Busy>(null)
  const [tried, setTried] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [referenced, setReferenced] = useState(false)
  const pending = useRef<string | null>(null)
  const counter = useRef(0)

  usePluginMessage((msg) => {
    if (msg.type !== 'token-write-done' && msg.type !== 'token-write-error') return
    if (msg.requestId !== pending.current) return
    pending.current = null
    const wasDeleting = busy === 'deleting'
    setBusy(null)
    if (msg.type === 'token-write-error') {
      if (wasDeleting && msg.code === 'TOKEN_REFERENCED') {
        setReferenced(true)
        return
      }
      setFailure(msg.message)
      return
    }
    reset()
    onDone()
  })

  const reset = () => {
    setDraft(null)
    setInitial(null)
    setTried(false)
    setFailure(null)
    setConfirmingDelete(false)
    setReferenced(false)
  }

  const start = (next: ITokenDraft) => {
    reset()
    setDraft(next)
    setInitial(next)
  }

  const send = (kind: Exclude<Busy, null>, build: (requestId: string) => void) => {
    counter.current += 1
    const requestId = `token-write-${counter.current}`
    pending.current = requestId
    setBusy(kind)
    setFailure(null)
    build(requestId)
  }

  const errors = draft && view ? TokenDraft.validate(draft, view, i18n) : {}
  const valid = Object.keys(errors).length === 0
  const changed = draft && initial ? TokenDraft.changed(draft, initial) : false

  return {
    draft,
    isNew: Boolean(draft && !draft.variableId),
    busy,
    errors: tried ? errors : {},
    failure,
    confirmingDelete,
    referenced,
    canSave: Boolean(draft) && changed && busy === null,
    openNew: (collection, preset = null) => start(TokenDraft.empty(collection, preset)),
    openEdit: (variable) => {
      const collection = view?.collections.find((item) => item.id === variable.collectionId)
      if (collection) start(TokenDraft.fromView(variable, collection))
    },
    close: () => {
      if (busy) return
      pending.current = null
      reset()
    },
    update: (next) => {
      setDraft(next)
      setFailure(null)
    },
    save: () => {
      if (!draft || busy) return
      setTried(true)
      if (!valid) return
      const normalized = TokenDraft.normalize(draft)
      send('saving', (requestId) =>
        postToPlugin({ type: 'save-token', requestId, draft: normalized, ...(projectId ? { projectId } : {}) }),
      )
    },
    askDelete: (asking) => {
      setConfirmingDelete(asking)
      if (!asking) setReferenced(false)
    },
    remove: (detachReference = false) => {
      const variableId = draft?.variableId
      if (!variableId || busy) return
      send('deleting', (requestId) =>
        postToPlugin({
          type: 'delete-token',
          requestId,
          variableId,
          ...(projectId ? { projectId } : {}),
          ...(detachReference ? { detachReference } : {}),
        }),
      )
    },
  }
}
