/*
 * -----------------------------------------------------------------
 * Copyright © 2026 Anystation Inc. All rights reserved.
 * See License for license information.
 * -----------------------------------------------------------------
 */

import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './app/app'
import './ui.css'

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement)
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)