# UISqueezy Plugin Release Notes

## Unreleased

### Added

- Added a collections sidebar to the Variables screen for token modules: Colors, Typography, Border Radius, Spacing, Shadow, Size, Breakpoint, and Z-Indices.
- Added modular Variables screen structure with separate header, content, and footer components.
- Added search support across Variables collections.
- Added Colors list/grid view toggle and a grid swatch view.
- Added module-based token loading from the collections sidebar.
- Added in-memory module cache with TTL, loading dedupe, force refresh, and module-scoped error state.
- Added active collection refresh control and last-loaded status in the Variables header.
- Added debug logging for collection selection, module fetch requests, responses, successes, cache hits, and errors.

### Changed

- Updated plugin token fetch flow so Variables collection navigation requests only the selected token module.
- Kept Home sync on the aggregate token endpoint so full Figma variable sync behavior remains intact.
- Updated token message contracts to support partial module responses and module-specific errors.
- Kept existing sync, pull, and copy behavior compatible with the previous plugin flow.

### Backend Contract

- Requires backend support for module token endpoints:
  - `GET /api/v1/figma/tokens/:projectId/colors`
  - `GET /api/v1/figma/tokens/:projectId/typography`
  - `GET /api/v1/figma/tokens/:projectId/radii`
  - `GET /api/v1/figma/tokens/:projectId/spacing`
  - `GET /api/v1/figma/tokens/:projectId/shadow`
  - `GET /api/v1/figma/tokens/:projectId/size`
  - `GET /api/v1/figma/tokens/:projectId/breakpoint`
  - `GET /api/v1/figma/tokens/:projectId/zIndices`

### Verification

- Plugin production build passes with `npm.cmd run build`.
- Backend build passes with `pnpm.cmd run build`.
