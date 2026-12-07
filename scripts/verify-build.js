#!/usr/bin/env node
// -----------------------------------------------------------------
// Copyright © 2026 UISqueezy Inc.
// Licensed under the MIT License. See LICENSE in the project root.
// -----------------------------------------------------------------

const fs = require('node:fs')
const path = require('node:path')

const root = path.join(__dirname, '..')
const files = [path.join(root, 'dist', 'code.js'), path.join(root, 'dist', 'ui.html')]

for (const f of files) {
  if (!fs.existsSync(f)) {
    console.error(`❌  ${path.basename(f)} bulunamadı. Önce npm run build çalıştırın.`)
    process.exit(1)
  }
}

const code = fs.readFileSync(files[0], 'utf8')

const checks = [
  {
    label: "process.env bundle'a sızmamış (Figma sandbox güvenliği)",
    pass: !code.includes('process.env'),
    fix: "env.ts veya başka bir dosyada process.env.* kullanımı var — __APP_*__ define'larına geç",
  },
  {
    label: "process objesi bundle'a sızmamış",
    pass: !code.includes('process.'),
    fix: 'Bir modül process.* kullanıyor — DefinePlugin veya ProvidePlugin ile ele al',
  },
  {
    label: "__DEV__ production'da false olarak gömülmüş",
    pass:
      code.includes('uisqueezy-api-production.up.railway.app') &&
      !code.includes('uisqueezy-api-staging.up.railway.app'),
    fix: 'webpack.config.js → __DEV__: JSON.stringify(false) olmalı',
  },
  {
    label: 'Production API URL mevcut',
    pass: code.includes('uisqueezy-api-production.up.railway.app'),
    fix: "__API_PROD_URL__ webpack.config.js DefinePlugin'e eklenmemiş",
  },
  {
    label: "localhost URL production path'inde çalışmıyor (__DEV__=false dalı)",
    // isLocal:!1 olduğunda resolveApiUrl direkt productionUrl döner
    // Bundle'da localhost var ama __DEV__=false bloğu onu kullanmaz
    pass: !code.includes('localhost') && !code.includes('127.0.0.1'),
    fix: '__DEV__ false olarak gömülmeli',
  },
]

let failed = false
console.log('\n🔍  Production build doğrulanıyor...\n')

for (const check of checks) {
  if (check.pass) {
    console.log(`  ✅  ${check.label}`)
  } else {
    console.error(`  ❌  ${check.label}`)
    console.error(`      → ${check.fix}`)
    failed = true
  }
}

console.log()

if (failed) {
  console.error('🚨  Build doğrulama BAŞARISIZ — yukarıdaki hataları düzeltin.\n')
  process.exit(1)
} else {
  console.log("🎉  Build doğrulama başarılı — production'a deploy edilebilir.\n")
}
