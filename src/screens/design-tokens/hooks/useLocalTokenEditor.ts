/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { useRef, useState } from 'react'
import { usePluginMessage } from '@/hooks/usePluginMessage'
import { useI18n } from '@/i18n'
import { LocalTokenDraft } from '@/shared/design-tokens/local-token.draft'
import type {
  IDesignTokenCollectionView,
  IDesignTokensView,
  IDesignTokenVariableView,
  ILocalTokenDraft,
  LocalTokenErrors,
} from '@/types'
import { postToPlugin } from '@/utils'

type Busy = 'saving' | 'deleting' | null

export interface ILocalTokenEditor {
  draft: ILocalTokenDraft | null
  isNew: boolean
  busy: Busy
  /** Field errors, shown once the user tried to save. */
  errors: LocalTokenErrors
  /** Error from Figma (the sandbox), shown above the footer. */
  failure: string | null
  confirmingDelete: boolean
  canSave: boolean
  openNew: (collection: IDesignTokenCollectionView) => void
  openEdit: (variable: IDesignTokenVariableView) => void
  close: () => void
  update: (draft: ILocalTokenDraft) => void
  save: () => void
  askDelete: (asking: boolean) => void
  remove: () => void
}

/**
 * The local token editor: a draft of a new or existing token of the open Figma file, saved or
 * deleted by the sandbox. `onDone` reloads the file view after a change.
 */
export function useLocalTokenEditor(view: IDesignTokensView | null, onDone: () => void): ILocalTokenEditor {
  const i18n = useI18n()
  const [draft, setDraft] = useState<ILocalTokenDraft | null>(null)
  const [initial, setInitial] = useState<ILocalTokenDraft | null>(null)
  const [busy, setBusy] = useState<Busy>(null)
  const [tried, setTried] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const pending = useRef<string | null>(null)
  const counter = useRef(0)

  usePluginMessage((msg) => {
    if (msg.type !== 'local-token-done' && msg.type !== 'local-token-error') return
    if (msg.requestId !== pending.current) return
    pending.current = null
    setBusy(null)
    if (msg.type === 'local-token-error') {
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
  }

  const start = (next: ILocalTokenDraft) => {
    reset()
    setDraft(next)
    setInitial(next)
  }

  const send = (kind: Exclude<Busy, null>, build: (requestId: string) => void) => {
    counter.current += 1
    const requestId = `local-token-${counter.current}`
    pending.current = requestId
    setBusy(kind)
    setFailure(null)
    build(requestId)
  }

  const errors = draft && view ? LocalTokenDraft.validate(draft, view, i18n) : {}
  const valid = Object.keys(errors).length === 0
  const changed = draft && initial ? LocalTokenDraft.changed(draft, initial) : false

  return {
    draft,
    isNew: Boolean(draft && !draft.variableId),
    busy,
    errors: tried ? errors : {},
    failure,
    confirmingDelete,
    canSave: Boolean(draft) && changed && busy === null,
    openNew: (collection) => start(LocalTokenDraft.empty(collection)),
    openEdit: (variable) => {
      const collection = view?.collections.find((item) => item.id === variable.collectionId)
      if (collection) start(LocalTokenDraft.fromView(variable, collection))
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
      const normalized = LocalTokenDraft.normalize(draft)
      send('saving', (requestId) => postToPlugin({ type: 'save-local-token', requestId, draft: normalized }))
    },
    askDelete: (asking) => setConfirmingDelete(asking),
    remove: () => {
      const variableId = draft?.variableId
      if (!variableId || busy) return
      send('deleting', (requestId) => postToPlugin({ type: 'delete-local-token', requestId, variableId }))
    },
  }
}
