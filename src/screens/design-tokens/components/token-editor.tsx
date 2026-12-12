/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import { Trash2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { useI18n } from '@/i18n'
import type { ITranslate } from '@/i18n/i18n'
import type { ITokenEditor } from '@/screens/design-tokens/hooks'
import type { TokenEditAccess } from '@/screens/design-tokens/types'
import { type ITokenAliasOption, TokenDraft } from '@/shared/design-tokens/token.draft'
import { ColorFormat } from '@/shared/export/renderers/color.format'
import type { DesignTokenVariableType, IDesignTokensView, TokenDraftValue } from '@/types'
import {
  Button,
  Checkbox,
  InfoTooltip,
  Input,
  Segmented,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetContent,
  Textarea,
} from '@/ui'

const TYPES: DesignTokenVariableType[] = ['COLOR', 'FLOAT', 'STRING', 'BOOLEAN']

interface ITokenEditorProps {
  editor: ITokenEditor
  view: IDesignTokensView
  /** Open Figma file or linked UISqueezy project: changes the subtitle and shows the credit cost. */
  access: TokenEditAccess
}

/** Type name inside a sentence ("Edit color token"); German keeps nouns capitalised. */
function typeWord(type: DesignTokenVariableType, i18n: ITranslate & { locale: string }): string {
  const label = i18n.t(`designTokens.types.${type}`)
  return i18n.locale.startsWith('de') ? label : label.toLocaleLowerCase(i18n.locale)
}

/** Drawer that creates, edits and deletes a token of the open Figma file or of the linked UISqueezy project. */
export function TokenEditor({ editor, view, access }: ITokenEditorProps) {
  const i18n = useI18n()
  const { t } = i18n
  const { draft } = editor
  const collection = draft ? view.collections.find((item) => item.id === draft.collectionId) : undefined
  const busy = editor.busy !== null
  const type = draft ? typeWord(draft.type, i18n) : ''
  const cost = access.mode === 'project' && access.cost ? i18n.tn('designTokens.editor.cost', access.cost) : null

  const footer = !draft ? null : editor.confirmingDelete ? (
    <div className="flex w-full flex-col gap-2">
      <div>
        <p className="text-[12px] font-semibold">{t('designTokens.editor.deleteTitle')}</p>
        <p className="text-[11px] text-muted-foreground">
          {editor.referenced ? t('designTokens.editor.referencedText') : t('designTokens.editor.deleteText')}
        </p>
      </div>
      <div className="flex justify-end gap-2">
        {cost && <span className="mr-auto self-center text-[10px] text-muted-foreground">{cost}</span>}
        <Button variant="outline" size="sm" disabled={busy} onClick={() => editor.askDelete(false)}>
          {t('designTokens.editor.cancel')}
        </Button>
        <Button variant="destructive" size="sm" disabled={busy} onClick={() => editor.remove(editor.referenced)}>
          {editor.busy === 'deleting'
            ? t('designTokens.editor.deleting')
            : editor.referenced
              ? t('designTokens.editor.deleteDetach')
              : t('designTokens.editor.deleteConfirm')}
        </Button>
      </div>
    </div>
  ) : (
    <>
      {!editor.isNew && (
        <Button
          variant="ghost"
          size="sm"
          disabled={busy}
          onClick={() => editor.askDelete(true)}
          className="text-destructive hover:text-destructive"
        >
          <Trash2 aria-hidden="true" />
          {t('designTokens.editor.delete')}
        </Button>
      )}
      <div className="flex-1" />
      {cost && <span className="text-[10px] text-muted-foreground">{cost}</span>}
      <Button variant="outline" size="sm" disabled={busy} onClick={editor.close}>
        {t('designTokens.editor.cancel')}
      </Button>
      <Button size="sm" disabled={!editor.canSave} onClick={editor.save}>
        {editor.busy === 'saving'
          ? t('designTokens.editor.saving')
          : editor.isNew
            ? t('designTokens.editor.create')
            : t('designTokens.editor.save')}
      </Button>
    </>
  )

  return (
    <Sheet open={Boolean(draft)} onOpenChange={(open) => !open && editor.close()}>
      {draft && collection && (
        <SheetContent
          title={
            editor.isNew ? t('designTokens.editor.titleNew', { type }) : t('designTokens.editor.titleEdit', { type })
          }
          description={
            access.mode === 'project' ? t('designTokens.editor.subtitleProject') : t('designTokens.editor.subtitle')
          }
          closeLabel={t('designTokens.editor.close')}
          footer={footer}
          onEscapeKeyDown={(event) => busy && event.preventDefault()}
          onPointerDownOutside={(event) => busy && event.preventDefault()}
        >
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              editor.save()
            }}
          >
            <Field
              id="local-token-name"
              label={t('designTokens.editor.name')}
              info={t('designTokens.editor.nameInfo')}
              error={editor.errors.name}
            >
              <Input
                id="local-token-name"
                autoFocus
                value={draft.name}
                placeholder={t('designTokens.editor.namePlaceholder')}
                aria-invalid={Boolean(editor.errors.name)}
                onChange={(event) => editor.update({ ...draft, name: event.target.value })}
                className="h-8 font-mono"
              />
            </Field>

            {editor.isNew && (
              <div className={draft.preset ? 'grid grid-cols-1 gap-3' : 'grid grid-cols-2 gap-3'}>
                <Field
                  id="local-token-collection"
                  label={t('designTokens.editor.collection')}
                  info={t('designTokens.editor.collectionInfo')}
                >
                  <Select
                    value={draft.collectionId}
                    onValueChange={(id) => {
                      const next = view.collections.find((item) => item.id === id)
                      if (next) editor.update(TokenDraft.withCollection(draft, next))
                    }}
                  >
                    <SelectTrigger id="local-token-collection" className="h-8 w-full">
                      <SelectValue>{collection.name}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {view.collections.map((item) => (
                        <SelectItem key={item.id} value={item.id}>
                          {item.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                {!draft.preset && (
                  <Field
                    id="local-token-type"
                    label={t('designTokens.editor.type')}
                    info={t('designTokens.editor.typeInfo')}
                  >
                    <Select
                      value={draft.type}
                      onValueChange={(next) =>
                        editor.update(TokenDraft.withType(draft, next as DesignTokenVariableType))
                      }
                    >
                      <SelectTrigger id="local-token-type" className="h-8 w-full">
                        <SelectValue>{t(`designTokens.types.${draft.type}`)}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {TYPES.map((item) => (
                          <SelectItem key={item} value={item}>
                            {t(`designTokens.types.${item}`)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                )}
              </div>
            )}

            <section className="flex flex-col gap-2">
              <FieldLabel label={t('designTokens.editor.values')} info={t('designTokens.editor.valuesInfo')} />
              {collection.modes.map((mode) => {
                const value = draft.values[mode.id] ?? TokenDraft.defaultValue(draft.type)
                return (
                  <ModeValue
                    key={mode.id}
                    id={`local-token-value-${mode.id}`}
                    modeName={collection.modes.length > 1 ? mode.name : null}
                    type={draft.type}
                    value={value}
                    options={TokenDraft.aliasOptions(view, draft)}
                    error={editor.errors[`value:${mode.id}`]}
                    onChange={(next) => editor.update({ ...draft, values: { ...draft.values, [mode.id]: next } })}
                  />
                )
              })}
            </section>

            <Field
              id="local-token-description"
              label={t('designTokens.editor.description')}
              info={t('designTokens.editor.descriptionInfo')}
            >
              <Textarea
                id="local-token-description"
                value={draft.description}
                placeholder={t('designTokens.editor.descriptionPlaceholder')}
                onChange={(event) => editor.update({ ...draft, description: event.target.value })}
              />
            </Field>

            {editor.failure && (
              <p role="alert" className="rounded-md bg-destructive/10 px-2.5 py-2 text-[11px] text-destructive">
                {editor.failure}
              </p>
            )}
            <button type="submit" hidden aria-hidden="true" tabIndex={-1} />
          </form>
        </SheetContent>
      )}
    </Sheet>
  )
}

function FieldLabel({ label, info, htmlFor }: { label: string; info: string; htmlFor?: string }) {
  return (
    <div className="flex items-center gap-1">
      <label htmlFor={htmlFor} className="text-[11px] font-semibold text-foreground">
        {label}
      </label>
      <InfoTooltip text={info} />
    </div>
  )
}

function Field({
  id,
  label,
  info,
  error,
  children,
}: {
  id: string
  label: string
  info: string
  error?: string
  children: ReactNode
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <FieldLabel label={label} info={info} htmlFor={id} />
      {children}
      {error && <p className="text-[10px] text-destructive">{error}</p>}
    </div>
  )
}

interface IModeValueProps {
  id: string
  modeName: string | null
  type: DesignTokenVariableType
  value: TokenDraftValue
  options: ITokenAliasOption[]
  error?: string
  onChange: (value: TokenDraftValue) => void
}

/** One mode's value: typed by hand or a reference to another token. */
function ModeValue({ id, modeName, type, value, options, error, onChange }: IModeValueProps) {
  const i18n = useI18n()
  const { t } = i18n
  const isAlias = value.kind === 'alias'
  return (
    <div className="flex flex-col gap-1.5 rounded-lg border border-border p-2.5">
      <div className="flex items-center gap-2">
        <span className="min-w-0 flex-1 truncate text-[11px] font-semibold text-muted-foreground">
          {modeName ?? ''}
        </span>
        <Segmented
          value={isAlias ? 'reference' : 'own'}
          aria-label={modeName ?? t('designTokens.editor.values')}
          className="h-7"
          items={[
            { value: 'own', label: t('designTokens.editor.own') },
            { value: 'reference', label: t('designTokens.editor.reference') },
          ]}
          onChange={(next) => {
            if (next === 'reference' && !isAlias) onChange({ kind: 'alias', variableId: '' })
            if (next === 'own' && isAlias) onChange(TokenDraft.defaultValue(type))
          }}
        />
      </div>
      {value.kind === 'alias' ? (
        <Select
          value={value.variableId || undefined}
          disabled={!options.length}
          onValueChange={(variableId) => onChange({ kind: 'alias', variableId })}
        >
          <SelectTrigger id={id} aria-invalid={Boolean(error)} className="h-8 w-full font-mono">
            <SelectValue
              placeholder={
                options.length
                  ? t('designTokens.editor.referencePlaceholder')
                  : t('designTokens.editor.noReferences', { type: typeWord(type, i18n) })
              }
            >
              {options.find((option) => option.variableId === value.variableId)?.name}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem key={option.variableId} value={option.variableId}>
                <span className="font-mono">{option.name}</span>
                <span className="ml-1.5 text-muted-foreground">{option.collectionName}</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : value.kind === 'boolean' ? (
        <div className="flex h-8 items-center gap-2">
          <Checkbox
            id={id}
            checked={value.value}
            onCheckedChange={(checked) => onChange({ kind: 'boolean', value: checked === true })}
          />
          <label htmlFor={id} className="font-mono text-[11px]">
            {value.value ? 'true' : 'false'}
          </label>
        </div>
      ) : value.kind === 'color' ? (
        <div className="flex items-center gap-2">
          <input
            type="color"
            data-slot="color-input"
            aria-label={modeName ?? t('designTokens.editor.own')}
            value={pickerHex(value.text)}
            onChange={(event) => onChange({ kind: 'color', text: event.target.value.toUpperCase() })}
            className="size-8 shrink-0 cursor-pointer rounded-md border border-border bg-background p-0.5"
          />
          <Input
            id={id}
            value={value.text}
            aria-invalid={Boolean(error)}
            onChange={(event) => onChange({ kind: 'color', text: event.target.value })}
            className="h-8 font-mono"
          />
        </div>
      ) : (
        <Input
          id={id}
          value={value.text}
          inputMode={value.kind === 'number' ? 'decimal' : undefined}
          aria-invalid={Boolean(error)}
          onChange={(event) => onChange({ kind: value.kind, text: event.target.value })}
          className="h-8 font-mono"
        />
      )}
      {error && <p className="text-[10px] text-destructive">{error}</p>}
    </div>
  )
}

/** `#rrggbb` for the native color picker (it has no alpha); black while the text is not a color yet. */
function pickerHex(text: string): string {
  const color = ColorFormat.parse(text)
  return color
    ? ColorFormat.format({ ...color, a: 1 }, 'hex')
        .slice(0, 7)
        .toLowerCase()
    : '#000000'
}
