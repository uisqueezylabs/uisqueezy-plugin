# UISqueezy: Design Tokens for Figma

A Figma plugin that syncs design tokens between [UISqueezy](https://uisqueezy.com) and Figma Variables.
It pulls token collections from your UISqueezy project into Figma and pushes Figma Variables back.

The plugin is open source under the [MIT License](LICENSE). The UISqueezy backend it talks to is a separate,
private service.

> This repository is not an npm package (`"private": true` in `package.json` only blocks accidental publishing).
> Releases ship through the [Figma Community](https://www.figma.com/community).

## Requirements

- Node.js 22 or newer
- [pnpm](https://pnpm.io) 9
- The Figma desktop app (needed to load a development plugin)
- A UISqueezy account to sign in and sync tokens

## Getting started

```bash
pnpm install
pnpm build
```

Then in the Figma desktop app: **Plugins → Development → Import plugin from manifest…** and pick `manifest.json`
from this folder. Figma loads `dist/code.js` and `dist/ui.html`.

For day-to-day work, `pnpm watch` rebuilds on change. Build-time settings (plugin window size, storage key)
can be overridden in a `.env` file; copy `.env.example` to start. No secrets are needed.

### API endpoints

| Build                      | API                                       |
| -------------------------- | ----------------------------------------- |
| `pnpm build`               | Production                                |
| `pnpm watch` (development) | Staging                                   |
| `pnpm build:local`         | `http://localhost:5001` (your own server) |

The allowed hosts are listed under `networkAccess` in `manifest.json`.

## Scripts

| Command             | What it does                                              |
| ------------------- | --------------------------------------------------------- |
| `pnpm test`         | Runs the Vitest suite                                     |
| `pnpm typecheck`    | Type-checks the plugin and the tests                      |
| `pnpm lint`         | Biome lint and format check (`pnpm lint:fix` to fix)      |
| `pnpm build`        | Production build into `dist/`                             |
| `pnpm build:verify` | Production build plus checks in `scripts/verify-build.js` |
| `pnpm changeset`    | Records a release note for the next version               |

## Project layout

| Path         | Contents                                                                |
| ------------ | ----------------------------------------------------------------------- |
| `src/`       | React UI (`ui.tsx`) and the Figma sandbox entry (`code.ts`, `sandbox/`) |
| `contract/`  | Wire contract with the backend: types, JSON schemas, fixtures           |
| `__tests__/` | Tests, mirroring `src/`                                                 |
| `assets/`    | Fonts and Figma Community images                                        |
| `agents/`    | Coding rules for this repo (used by humans and AI coding agents)        |

Start with [CONTRIBUTING.md](CONTRIBUTING.md) and the rule files in [`agents/`](agents/) before you change code.

## Backend contract

The UISqueezy backend is a private service. Everything the plugin needs from it, the request and response types,
JSON schemas and example payloads, is mirrored in `contract/`, and the tests run against the fixtures there, so
you do not need the backend to build or test.

`pnpm contract:sync` and `pnpm contract:check` need a backend checkout and are for maintainers only.

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) and follow the
[Code of Conduct](CODE_OF_CONDUCT.md). To report a security issue, see [SECURITY.md](SECURITY.md); do not
open a public issue for it.

## License

[MIT](LICENSE) © 2026 UISqueezy Inc. The bundled Manrope font is under the SIL Open Font License; see
[NOTICE](NOTICE).
