# uisqueezy-figma-plugin

## 1.1.2

### Patch Changes

- f6bc3ab: Screens now open through React Router. Nothing changes on screen; Export's result page and Dev Mode's tabs are routes of their own, and showing a token from Token health opens Collections on it.

## 1.1.1

### Patch Changes

- dafb34b: Swift and Kotlin exports are shorter: one line per token, without comments. Kotlin adds `TokenTheme` and `LocalTokenColors` so Compose screens read colors the way they read MaterialTheme.

## 1.1.0

### Minor Changes

- Works in any Figma file without an account: browse the file's variables and styles sorted into pages like Colors, Typography and Dimensions, create, edit and delete tokens, check token health and export code. Signing in adds Pull from Figma and Sync to Figma with a UISqueezy project.
- Export to CSS, SCSS, LESS, Tailwind CSS v4, TypeScript, JavaScript with types, DTCG, Swift and Kotlin, with mode, color format, prefix, collection and alias settings, a code preview, copy, download and a ZIP with several formats.
- Developer handoff: a ready CLI config, MCP setup for AI editors and the export API address for the tokens on screen.
- Dev Mode: inspect the tokens and styles a layer uses, browse every token with its code name, and see tokens in Figma's code panel.
- Token health: broken or circular aliases, missing mode values, duplicate names and names that clash in code, each with a link to the token.
- Support for UISqueezy projects on the new design tokens model: collections, modes, variables, text styles and effect styles sync exactly as Figma has them, and Figma-side changes are shown for review before they are overwritten.
- English, Turkish, German and Russian, chosen in Settings.
- Refreshed Home, Settings and navigation, matching the UISqueezy web app.

## 1.0.25

### Patch Changes

- Pull from Figma keeps your Figma variable names: colors without a tone number are no longer given made-up 100/200 numbers, brand color paths stay apart, and typography sorts h1–h6 sizes, numeric font weights and the body font correctly. The Tokens screen can be filtered by Figma collection, and Sync to Figma recreates collections and variables deleted in the Figma file.
