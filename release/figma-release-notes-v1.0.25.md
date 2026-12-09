# UISqueezy Plugin v1.0.25

## Figma Release Notes

UISqueezy Plugin v1.0.25 makes Pull from Figma keep your variables as you named them in Figma, lets you filter tokens by Figma collection, and brings back collections and variables that were deleted in the Figma file on the next sync.

## What's New

- Filter tokens by Figma collection: the Tokens screen has a collection picker, so you can see only the tokens that came from one collection.

## Improvements

- Pull from Figma keeps your names: a color without a tone number, such as `color/primary` or `color/brand/sky-strong`, comes in as one token with exactly that name. The plugin no longer gives it a made-up number like 100 or 200, and the Tokens screen lists it under its Figma name.
- Colors from different brands in one collection stay apart: `color/alpha/cyan/100` and `color/beta/cyan/100` are grouped as `alpha/cyan` and `beta/cyan` instead of being merged.
- Typography is sorted the way you named it: `h1` to `h6` sizes are heading sizes, numeric font weights are weights, and a family named like `font-family/base` becomes the body font.

## Fixes

- Sync to Figma recreates collections and variables that were deleted in the Figma file, instead of skipping them.
- Fixed several colors without a tone number in one group being reduced to one on Pull from Figma.

## Copy For Figma Publish

UISqueezy Plugin v1.0.25 keeps your Figma variable names on Pull from Figma: colors without a tone number come in exactly as named, brand color paths stay apart, and typography sizes, weights and fonts land in the right place.

The Tokens screen can now be filtered by Figma collection, and Sync to Figma recreates collections and variables that were deleted in the Figma file.
