/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

export interface IErrorMessage {
  type: 'error'
  message: string
}

export interface IProgressMessage {
  type: 'progress'
  message: string
}

export interface ICancelMessage {
  type: 'cancel'
}

export interface ICopyMessage {
  type: 'copy'
  text: string
}

export interface IDisconnectMessage {
  type: 'disconnect'
}

export interface IResizeUIMessage {
  type: 'resize-ui'
  width: number
  height: number
  persist?: boolean
}
