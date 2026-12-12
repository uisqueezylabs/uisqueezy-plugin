/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IFigmaPullPayloadV3 } from '@contract/v3'
import type { ExportFormatId, IExportModeAxis, IExportOptions, IExportResult } from '../../export'

export interface IFetchExportModesMessage {
  type: 'fetch-export-modes'
  projectId: string
}

export interface IExportModesSuccessMessage {
  type: 'export-modes-success'
  projectId: string
  axes: IExportModeAxis[]
  /** Formats last zipped in this Figma file, or null when none was saved. */
  bundleFormats: ExportFormatId[] | null
}

export interface IRunExportMessage {
  type: 'run-export'
  projectId: string
  /** Echoed back so the UI keeps only the answer to its latest request. */
  requestId: number
  options: IExportOptions
}

export interface IExportSuccessMessage {
  type: 'export-success'
  projectId: string
  requestId: number
  result: IExportResult
}

export interface IExportErrorMessage {
  type: 'export-error'
  projectId: string
  requestId: number | null
  message: string
}

export interface IRunExportBundleMessage {
  type: 'run-export-bundle'
  projectId: string
  requestId: number
  options: IExportOptions
  formats: ExportFormatId[]
}

export interface IExportBundleSuccessMessage {
  type: 'export-bundle-success'
  projectId: string
  requestId: number
  results: IExportResult[]
}

export interface IExportBundleErrorMessage {
  type: 'export-bundle-error'
  projectId: string
  requestId: number
  message: string
}

/** What a local export (no UISqueezy project) asks the open file for. */
export type LocalExportPurpose = 'modes' | 'export' | 'bundle'

/** Reads the open Figma file for an export made in the plugin. */
export interface IFetchLocalExportMessage {
  type: 'fetch-local-export'
  requestId: number
  purpose: LocalExportPurpose
  /** `bundle`: the picked formats, saved for the next time. */
  formats?: ExportFormatId[]
}

export interface ILocalExportSourceMessage {
  type: 'local-export-source'
  requestId: number
  purpose: LocalExportPurpose
  payload: IFigmaPullPayloadV3
  fileName: string
  /** Formats last zipped in this Figma file, or null when none was saved. */
  bundleFormats: ExportFormatId[] | null
}

export interface ILocalExportErrorMessage {
  type: 'local-export-error'
  requestId: number
  purpose: LocalExportPurpose
  message: string
}
