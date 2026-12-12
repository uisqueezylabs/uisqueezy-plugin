/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IPluginLogoutMessage, ISelectOrganizationMessage, IStartPluginLoginMessage } from './auth'
import type { IFetchCollectionDetailMessage, IFetchCollectionsMessage } from './collections'
import type { ISaveConfigMessage } from './config'
import type { IFetchDesignTokensMessage, IRenewFileIdentityMessage } from './design-tokens'
import type {
  IFetchExportModesMessage,
  IFetchLocalExportMessage,
  IRunExportBundleMessage,
  IRunExportMessage,
} from './export'
import type { IPullMessage } from './pull'
import type { ICancelMessage, ICopyMessage, IDisconnectMessage, IResizeUIMessage, ISetLocaleMessage } from './shell'
import type { IPushApplyMessage, IPushCancelMessage, ISyncMessage } from './sync'
import type { IFetchModuleMessage } from './tokens'

export type PluginMessage =
  | ISyncMessage
  | IPushApplyMessage
  | IPushCancelMessage
  | IPullMessage
  | IFetchModuleMessage
  | IFetchCollectionsMessage
  | IFetchCollectionDetailMessage
  | IFetchDesignTokensMessage
  | IRenewFileIdentityMessage
  | IFetchExportModesMessage
  | IRunExportMessage
  | IRunExportBundleMessage
  | IFetchLocalExportMessage
  | IStartPluginLoginMessage
  | ISelectOrganizationMessage
  | IPluginLogoutMessage
  | ICancelMessage
  | ICopyMessage
  | ISaveConfigMessage
  | IDisconnectMessage
  | IResizeUIMessage
  | ISetLocaleMessage
