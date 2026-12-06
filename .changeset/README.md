# Changesets

This folder is managed by `@changesets/cli` for plugin versioning and changelog updates before a Figma Community publish.

## Release flow

1. While developing, record a change with `pnpm changeset` (patch / minor / major + summary).
2. Before publishing to Figma, run `pnpm changeset:version` to bump `package.json` and update `CHANGELOG.md`.
3. Run `pnpm build:verify` so the new version is embedded via `__PLUGIN_VERSION__`.
4. Upload the build to Figma Community using the updated version notes from `CHANGELOG.md`.

Full docs: https://changesets.dev
