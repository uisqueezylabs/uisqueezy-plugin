const path = require('path')
const webpack = require('webpack')
const HtmlWebpackPlugin = require('html-webpack-plugin')
const InlineChunkHtmlPlugin = require('inline-chunk-html-plugin')
const dotenv = require('dotenv')

// .env dosyasını oku, bulunamazsa boş obje kullan
const envFile = dotenv.config().parsed ?? {}

// Yalnızca APP_ prefix'li değerleri DefinePlugin'e aktar
const appEnv = Object.entries(envFile).reduce((acc, [key, value]) => {
  if (key.startsWith('APP_')) {
    acc[`process.env.${key}`] = JSON.stringify(value)
  }
  return acc
}, {})

module.exports = (env, argv) => ({
  mode: argv.mode === 'production' ? 'production' : 'development',
  // Figma'nın eval'i normal eval'den farklı çalıştığı için zorunlu
  devtool: argv.mode === 'production' ? false : 'inline-source-map',

  entry: {
    ui: './src/ui.tsx',     // React UI entry
    code: './src/code.ts',  // Figma plugin main thread
  },

  module: {
    rules: [
      // TypeScript ve TSX
      {
        test: /\.tsx?$/,
        use: 'ts-loader',
        exclude: /node_modules/,
      },
      // CSS
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader'],
      },
      // SVG
      {
        test: /\.svg$/,
        type: 'asset/inline',
      },
    ],
  },

  resolve: {
    extensions: ['.ts', '.tsx', '.js'],
  },

  output: {
    filename: '[name].js',
    path: path.resolve(__dirname, 'dist'),
  },

  plugins: [
    new webpack.DefinePlugin({
      global: {},
      ...appEnv,
    }),
    new HtmlWebpackPlugin({
      template: './src/ui.html',
      filename: 'ui.html',
      chunks: ['ui'],
      inject: 'body',
    }),
    // Script'leri inline olarak HTML'e gömme — Figma bunu gerektiriyor
    new InlineChunkHtmlPlugin(HtmlWebpackPlugin, [/ui/]),
  ],
})