/*
 * -----------------------------------------------------------------
 * Copyright © 2026 UISqueezy Inc.
 * Licensed under the MIT License. See LICENSE in the project root.
 * -----------------------------------------------------------------
 */

import type { IPluginLogoutMessage, ISelectOrganizationMessage, IStartPluginLoginMessage } from './auth'
import type { IFetchCollectionDetailMessage, IFetchCollectionsMessage } from './collections'
import type { ICreateProjectMessage, ISaveConfigMessage } from './config'
import type {
  IDeleteLocalTokenMessage,
  IFetchDesignTokensMessage,
  IRenewFileIdentityMessage,
  ISaveLocalTokenMessage,
} from './design-tokens'
import type { IFetchDevNamesMessage } from './dev-mode'
import type {
  IFetchExportModesMessage,
  IFetchLocalExportMessage,
  IRunExportBundleMessage,
  IRunExportMessage,
} from './export'
import type { IPullMessage } from './pull'
import type { ICancelMessage, ICopyMessage, IDisconnectMessage, IResizeUIMessage, ISetLocaleMessage } from './shell'
import type { IFetchSyncDiffMessage, IPushApplyMessage, IPushCancelMessage, ISyncMessage } from './sync'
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
  | ISaveLocalTokenMessage
  | IDeleteLocalTokenMessage
  | IFetchDevNamesMessage
  | IRenewFileIdentityMessage
  | IFetchExportModesMessage
  | IRunExportMessage
  | IRunExportBundleMessage
  | IFetchLocalExportMessage
  | IFetchSyncDiffMessage
  | ICreateProjectMessage
  | IStartPluginLoginMessage
  | ISelectOrganizationMessage
  | IPluginLogoutMessage
  | ICancelMessage
  | ICopyMessage
  | ISaveConfigMessage
  | IDisconnectMessage
  | IResizeUIMessage
  | ISetLocaleMessage
