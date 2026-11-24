# UISqueezy Plugin v1.0.22

## Figma Release Notes

UISqueezy Plugin v1.0.22 fixes an issue where signing in to UISqueezy could get stuck on "Opening UISqueezy sign in..." with no way to continue.

## Improvements

- Sign in errors are now shown on the Overview and Settings sign in cards, with a Try again button.
- Sign in now stops after 20 seconds with a clear message if UISqueezy cannot be reached, instead of waiting indefinitely.

## Fixes

- Fixed the sign in screen staying on "Opening UISqueezy sign in..." when the sign in request failed.
- Fixed the loading indicator not clearing after a sign in error.

## Copy For Figma Publish

UISqueezy Plugin v1.0.22 fixes signing in to UISqueezy. If the sign in request fails, the plugin now shows the error with a Try again button instead of staying on "Opening UISqueezy sign in...".

Sign in also stops with a clear message if UISqueezy cannot be reached, so you are never left waiting.
