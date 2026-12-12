const path = require('node:path')
const webpack = require('webpack')
const HtmlWebpackPlugin = require('html-webpack-plugin')
const InlineChunkHtmlPlugin = require('inline-chunk-html-plugin')
const dotenv = require('dotenv')
const packageJson = require('./package.json')

module.exports = (env, argv) => {
  const isProd = argv.mode === 'production'

  // Production → .env.production, development → .env
  const envFile = dotenv.config({ path: isProd ? '.env.production' : '.env' }).parsed ?? {}
  const envNumber = (key, fallback) => {
    const value = envFile[key]
    return value === undefined || value === '' ? fallback : Number(value)
  }

  // Yerel test: `npm run build:local` → --env api=http://localhost:5001. Yalnızca development
  // build'de; production build her zaman production API'ye gider (verify-build.js de bunu denetler).
  const localApiUrl = typeof env?.api === 'string' ? env.api.replace(/\/+$/, '') : ''
  if (isProd && localApiUrl) {
    throw new Error('--env api yalnızca development build ile kullanılabilir (npm run build:local)')
  }

  const pluginMinWidth = envNumber('APP_PLUGIN_MIN_WIDTH', 720)
  const pluginMinHeight = envNumber('APP_PLUGIN_MIN_HEIGHT', 520)
  const pluginMaxWidth = envNumber('APP_PLUGIN_MAX_WIDTH', 1440)
  const pluginMaxHeight = envNumber('APP_PLUGIN_MAX_HEIGHT', 960)

  const defines = {
    global: {},
    // Build modu — Figma sandbox'ında process objesi yok,
    // tüm değerler derleme zamanında sabit stringe dönüşür
    __DEV__: JSON.stringify(!isProd),
    __API_PROD_URL__: JSON.stringify('https://uisqueezy-api-production.up.railway.app'),
    __API_STG_URL__: JSON.stringify('https://uisqueezy-api-staging.up.railway.app'),
    __API_LOCAL_URL__: JSON.stringify(localApiUrl),
    // Web app (token pages linked from the export screen); a local build points at the local client
    __WEB_URL__: JSON.stringify(
      envFile.APP_WEB_URL ?? (localApiUrl ? 'http://localhost:20001' : 'https://www.uisqueezy.com'),
    ),
    __STORAGE_KEY__: JSON.stringify(envFile.APP_STORAGE_KEY ?? 'uisqueezy_config'),
    __PLUGIN_NAME__: JSON.stringify(envFile.APP_PLUGIN_NAME ?? 'UISqueezy'),
    __PLUGIN_VERSION__: JSON.stringify(packageJson.version),
    __PLUGIN_WIDTH__: JSON.stringify(envNumber('APP_PLUGIN_WIDTH', pluginMinWidth)),
    __PLUGIN_HEIGHT__: JSON.stringify(envNumber('APP_PLUGIN_HEIGHT', pluginMinHeight)),
    __PLUGIN_MIN_WIDTH__: JSON.stringify(pluginMinWidth),
    __PLUGIN_MIN_HEIGHT__: JSON.stringify(pluginMinHeight),
    __PLUGIN_MAX_WIDTH__: JSON.stringify(pluginMaxWidth),
    __PLUGIN_MAX_HEIGHT__: JSON.stringify(pluginMaxHeight),
  }

  return {
    mode: isProd ? 'production' : 'development',
    devtool: isProd ? false : 'inline-source-map',

    entry: {
      ui: './src/main.tsx',
      code: './src/code.ts',
    },

    module: {
      rules: [
        { test: /\.tsx?$/, use: 'ts-loader', exclude: /node_modules/ },
        { test: /\.css$/, use: ['style-loader', 'css-loader', 'postcss-loader'] },
        { test: /\.svg$/, type: 'asset/inline' },
        // Manrope: Figma eklentisi dış font sunucusuna erişemez, font ui.html içine gömülür
        { test: /\.woff2$/, type: 'asset/inline' },
      ],
    },

    resolve: {
      extensions: ['.ts', '.tsx', '.js'],
      alias: {
        '@sandbox': path.resolve(__dirname, 'src/sandbox'),
        '@contract': path.resolve(__dirname, 'contract'),
        '@': path.resolve(__dirname, 'src'),
      },
    },

    output: {
      filename: '[name].js',
      path: path.resolve(__dirname, 'dist'),
    },

    plugins: [
      new webpack.DefinePlugin(defines),
      new HtmlWebpackPlugin({
        template: './src/ui.html',
        filename: 'ui.html',
        chunks: ['ui'],
        inject: 'body',
      }),
      new InlineChunkHtmlPlugin(HtmlWebpackPlugin, [/ui/]),
    ],
  }
}
