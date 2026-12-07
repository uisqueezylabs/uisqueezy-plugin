# Contributing

Thanks for helping improve the UISqueezy Figma plugin. This guide covers how to set up the repo, what we expect
in a pull request, and which parts only maintainers can change.

By taking part you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Before you start

- For a bug, open an issue with the bug report template first, unless the fix is small and obvious.
- For a new feature or a larger refactor, open a feature request and wait for a maintainer to agree on the
  approach. This saves you work on a change we cannot merge.
- Security issues go through [SECURITY.md](SECURITY.md), never through a public issue.

## Setup

You need Node.js 22+, pnpm 9 and the Figma desktop app.

```bash
pnpm install
pnpm build
```

Import `manifest.json` in Figma under **Plugins → Development → Import plugin from manifest…**. See the
[README](README.md) for the API each build talks to.

## Repo rules

The rule files in [`agents/`](agents/) describe how code is organised in this repo: folder structure, file
names, tests, comments, naming and the React, API and sandbox layers. [CLAUDE.md](CLAUDE.md) indexes them.
They apply to every contribution, whether you write the code yourself or with an AI coding agent. In short:

- Tests live in the root `__tests__/` folder and mirror `src/`.
- Use the path aliases (`@/`, `@sandbox/`, `@contract`, `@tests/`) instead of long relative imports.
- `.tsx` files are kebab-case; hook files are camelCase and named like the hook (`useAuthState.ts`).
- Interfaces start with `I` (`IPushManifest`).
- Comments only when the code cannot say it, as TSDoc on the declaration. No `//` comments in function bodies.
- Every source file starts with the copyright header shown in [agents/comments.md](agents/comments.md).

## Checks

Run these before you open a pull request. CI runs the same ones.

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build:verify
```

Add or update tests for any change in behaviour.

## Changesets

If your change affects users of the plugin, add a changeset:

```bash
pnpm changeset
```

Pick `patch`, `minor` or `major` and write one line for the release notes. Maintainers run
`pnpm changeset:version` when they publish to the Figma Community. Docs, test and tooling changes do not need one.

## Pull requests

- Branch from `main` and keep each pull request focused on one change.
- Use a short, imperative title, for example `fix: keep alias order when pulling modes`.
- Fill in the pull request template, including how you tested in Figma when the UI or sync behaviour changes.
- A maintainer reviews every pull request before it is merged.

## Backend contract (maintainers only)

`contract/` mirrors the wire contract of the private UISqueezy backend. The generated files
(`contract/pull/pull-payload.ts`, `contract/push/push-manifest.ts`, the JSON schemas and `contract/__fixtures__/`)
must not be edited by hand.

`pnpm contract:sync` and `pnpm contract:check` copy from a backend checkout (`../uisqueezy-backend` or
`UISQ_BACKEND_DIR`), which only maintainers have. If your change needs a contract change, describe it in the issue
or pull request and a maintainer will update the backend and sync it.

## License

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE) of this project.
