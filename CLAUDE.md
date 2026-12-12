# UISqueezy Figma plugin

Figma plugin that syncs design tokens with UISqueezy. The UI app is in `src/` (`main.tsx`, routes in `src/routes`, shadcn/ui components in `src/ui`); the Figma sandbox entry is `src/code.ts` with domains in `src/sandbox/` (`@sandbox/`). UI-safe sync types and pure helpers live in `src/shared/` (`@/shared`). The backend wire contract stays in root `contract/` (`@contract`: `collections/`, `pull/`, `push/`, `__fixtures__/`). Tests are in `__tests__/`, static files in `assets/`.

## Agent rules

Rule files for agents working in this repo live in `agents/`. Read the matching file before you start work in that area.

| Area                                                  | File                                                             |
| ----------------------------------------------------- | ---------------------------------------------------------------- |
| Tests: location, helpers, naming                      | [agents/testing.md](agents/testing.md)                           |
| Comments: when to add them, TSDoc format              | [agents/comments.md](agents/comments.md)                         |
| Naming: `I` prefix for interfaces                     | [agents/naming.md](agents/naming.md)                             |
| Folder structure: where files go, file names, imports | [agents/structure.md](agents/structure.md)                       |
| React components and screens                          | [agents/react-components.md](agents/react-components.md)         |
| React hooks: state, effects, plugin messages          | [agents/react-hooks.md](agents/react-hooks.md)                   |
| Routing: React Router, routes, paths, Dev Mode tabs   | [agents/routing.md](agents/routing.md)                           |
| API and HTTP layer: classes, tokens, errors           | [agents/api-layer.md](agents/api-layer.md)                       |
| Plugin sandbox + contract: OOP plan and phases        | [agents/plugin-architecture.md](agents/plugin-architecture.md)   |
| Sandbox domain folders (api-style layout, phases A–D) | [agents/plugin-domain-layout.md](agents/plugin-domain-layout.md) |

## Commands

- `pnpm test` runs the Vitest suite.
- `pnpm typecheck` type-checks the plugin and the tests.
- `pnpm lint` / `pnpm lint:fix` run Biome check (lint + format); `pnpm format` formats only.
- `pnpm build` makes a production build with webpack.
- `pnpm build:verify` builds production and runs `scripts/verify-build.js`.
- `pnpm contract:sync` refreshes the contract schemas and fixtures in `contract/`.
- `pnpm changeset` records a version bump note; `pnpm changeset:version` applies pending changesets to `package.json` and `CHANGELOG.md` before a Figma Community publish.
