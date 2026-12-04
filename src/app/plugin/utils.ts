/// <reference types="@figma/plugin-typings" />

import { UIMessage } from "../types";

export function sendToUI(msg: UIMessage): void {
  figma.ui.postMessage(msg)
}
