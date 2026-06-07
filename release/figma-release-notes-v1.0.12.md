# UISqueezy Plugin v1.0.12

## Figma Release Notes

UISqueezy Plugin v1.0.12 improves the first-run window experience by opening the plugin at the supported minimum size by default.

## What's New

- Updated the first plugin launch size to match the minimum supported window size.
- Added configurable min/max window size environment values for release builds.

## Improvements

- Fresh plugin installs now open at `720x520` instead of the larger previous default size.
- Existing users who resized the plugin keep their remembered window size.
- Improved build configuration so empty size environment values do not produce invalid window dimensions.

## Fixes

- Fixed default width/height configuration so the plugin opens consistently within the supported resize bounds.

## Copy For Figma Publish

UISqueezy Plugin v1.0.12 updates the plugin's first-run window size. New users now start at the minimum supported size, while existing users keep their remembered resized window size.

This release also improves the size configuration used during builds, keeping the plugin window within the supported resize limits.
