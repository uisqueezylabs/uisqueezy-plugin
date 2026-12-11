# UISqueezy Plugin v1.1.0

## Figma Release Notes

UISqueezy Plugin v1.1.0 supports UISqueezy projects on the new design tokens model. Pull from Figma and Sync to Figma now carry your collections, modes, variables, text styles and effect styles exactly as Figma has them.

## What's New

- Design tokens projects: when a UISqueezy project uses the new design tokens model, the plugin syncs it with the new format automatically. Projects on the current model keep working as before.
- Pull from Figma sends collections, modes, variables (with aliases, scopes, code syntax, descriptions and publishing settings), text styles and effect styles as they are in Figma.
- Sync to Figma writes variables and styles back the same way. Text and effect styles are bound to their variables, and a variable created in the same sync can be used as an alias or a style binding right away.
- The Tokens and Collections screens show the project's collections, modes, variables and styles. Pick a mode to see its values; items not yet in the file or changed in UISqueezy are marked.
- Settings: "Treat this file as a new file" for duplicated Figma files, so the copy gets its own links in UISqueezy.

## Improvements

- Changes made in Figma since the last sync, for variables and styles, are shown for review before Sync to Figma overwrites them.
- Variables and styles deleted in UISqueezy are removed from the Figma file only when you choose to.
- A text style whose font is not available in Figma is skipped with a message; the rest of the sync continues.
- A sync that could not be recorded in UISqueezy is sent again later, for the new format too.

## Copy For Figma Publish

UISqueezy Plugin v1.1.0 supports projects on UISqueezy's new design tokens model: Pull from Figma and Sync to Figma carry collections, modes, variables, text styles and effect styles exactly as Figma has them, with aliases, scopes, code syntax and style bindings.

The Tokens and Collections screens show your collections, modes, variables and styles, Figma-side changes are reviewed before they are overwritten, and duplicated files can be treated as new files.
