# UISqueezy Figma plugin

Figma plugin that syncs design tokens with UISqueezy. Source is in `src/`, tests are in `__tests__/`, and static files (fonts, community images) are in the root `assets/` folder. Use the `@/` import alias for `src/`.

## Agent rules

Rule files for agents working in this repo live in `agents/`. Read the matching file before you start work in that area.

| Area | File |
| --- | --- |
| Tests: location, helpers, naming | [agents/testing.md](agents/testing.md) |
| Comments: when to add them, TSDoc format | [agents/comments.md](agents/comments.md) |
| Naming: `I` prefix for interfaces | [agents/naming.md](agents/naming.md) |
| Folder structure: where files go, file names, imports | [agents/structure.md](agents/structure.md) |
| React components and screens | [agents/react-components.md](agents/react-components.md) |
| React hooks: state, effects, plugin messages | [agents/react-hooks.md](agents/react-hooks.md) |

## Commands

- `pnpm test` runs the Vitest suite.
- `pnpm typecheck` type-checks the plugin and the tests.
- `pnpm build` makes a production build with webpack.
- `pnpm contract:sync` refreshes the contract schemas and fixtures in `src/contract/`.
