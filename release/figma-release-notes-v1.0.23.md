# UISqueezy Plugin v1.0.23

## Figma Release Notes

UISqueezy Plugin v1.0.23 rebuilds Sync to Figma and Pull from Figma. Light and dark themes become Figma modes, token references stay linked as variable aliases, and you review changes made in Figma before a sync overwrites them.

## What's New

- Sync to Figma writes your UISqueezy themes as Figma modes and keeps token references as variable aliases.
- Each variable shows its CSS variable name in Dev Mode, the same name as in your UISqueezy CSS export.
- Review before syncing: when a variable was changed in Figma since the last sync, choose per variable whether to keep the Figma value or use the UISqueezy value.
- Variables deleted in UISqueezy are listed before syncing, and you choose which ones to delete from the file.
- Pull from Figma links each Figma variable to its UISqueezy token, so renaming a variable no longer breaks the link. Multi-mode collections come back as themes, and aliases come back as token references.
- After a pull, a report shows what changed, conflicts where both sides changed, references that were kept, and tokens whose variables were deleted in Figma. UISqueezy saves a snapshot before every pull, so you can undo it from History.
- Out of credits? Sync to Figma still updates the file, and the plugin records the sync in UISqueezy automatically once credits are available.

## Improvements

- You stay signed in: the plugin renews its session in the background, also with the plugin open in several files.
- Signing out of the plugin no longer signs you out of the UISqueezy web app, and the other way round.
- Viewers can browse tokens; syncing and pulling need Editor access, and the plugin says so instead of failing.
- Clearer messages for missing credits, rate limits, files too large to pull, and connection problems.
- If the file still has variables from an older plugin version, the plugin asks you to pull once to link them instead of creating a second set.
- If your Figma plan does not allow another mode, the plugin syncs the default mode and tells you.

## Fixes

- Fixed being signed out of the plugin shortly after signing in.
- Fixed colours with transparency losing their alpha on Sync to Figma.
- Fixed colours named like `color/core/<family>/<shade>` in your own collections being skipped on Pull from Figma.

## Removed

- The plugin no longer connects with a project API key. If you used one, sign in with your UISqueezy account once; the stored key is removed.

## Copy For Figma Publish

UISqueezy Plugin v1.0.23 rebuilds Sync to Figma and Pull from Figma. Your UISqueezy themes become Figma modes, token references stay linked as variable aliases, and every variable shows its CSS variable name in Dev Mode.

Before a sync overwrites anything you changed in Figma, the plugin shows both values and lets you choose per variable. Pull from Figma links variables to tokens by ID and shows a report of what changed, with a snapshot to undo it.

You now stay signed in across files, viewers get a clear read-only experience, and Sync to Figma keeps working when you are out of credits. The plugin now connects with your UISqueezy account only; project API keys are no longer used.
