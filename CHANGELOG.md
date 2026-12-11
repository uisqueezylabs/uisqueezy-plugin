# uisqueezy-figma-plugin

## 1.1.0

### Minor Changes

- Support for UISqueezy projects on the new design tokens model. Pull from Figma sends collections, modes, variables, text styles and effect styles exactly as Figma has them, and Sync to Figma writes them back the same way: values, aliases, scopes, code syntax and descriptions, plus text and effect styles bound to their variables. Changes made in Figma since the last sync are shown for review before they are overwritten. The Tokens and Collections screens show the project's collections, modes, variables and styles, and Settings can treat a duplicated Figma file as a new file. Projects on the current model keep working as before.

## 1.0.25

### Patch Changes

- Pull from Figma keeps your Figma variable names: colors without a tone number are no longer given made-up 100/200 numbers, brand color paths stay apart, and typography sorts h1–h6 sizes, numeric font weights and the body font correctly. The Tokens screen can be filtered by Figma collection, and Sync to Figma recreates collections and variables deleted in the Figma file.
