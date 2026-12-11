/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IExportModeAxis, IExportOptions, IExportResult } from '../../export'

export interface IFetchExportModesMessage {
  type: 'fetch-export-modes'
  projectId: string
}

export interface IExportModesSuccessMessage {
  type: 'export-modes-success'
  projectId: string
  axes: IExportModeAxis[]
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
