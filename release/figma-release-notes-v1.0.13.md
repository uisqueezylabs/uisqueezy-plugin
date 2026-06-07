# UISqueezy Plugin v1.0.13

## Figma Release Notes

UISqueezy Plugin v1.0.13 improves Pull from Figma by syncing token key/name changes from Figma back into UISqueezy, not only token values.

## What's New

- Added support for pulling renamed Figma variable keys back into UISqueezy.
- Added source metadata tracking during Sync to Figma so renamed variables can still be matched correctly during Pull from Figma.

## Improvements

- Pull from Figma now handles both token key/name and value updates.
- Improved rename matching for color shades, typography tokens, dimension tokens, shadow tokens, size tokens, breakpoint tokens, and z-index tokens.
- Existing Figma variables without source metadata still use fallback matching where possible.

## Fixes

- Fixed Pull from Figma only updating token values while ignoring key/name edits made in Figma.

## Copy For Figma Publish

UISqueezy Plugin v1.0.13 improves Pull from Figma. Users can now rename Figma Variables and pull those key/name changes back into UISqueezy, alongside value updates.

This release also improves token matching during pull by tracking source metadata from Sync to Figma, with fallback support for existing variables where possible.
