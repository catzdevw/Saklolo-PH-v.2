# Bootstrap 5 migration — SakloloPH

This variant adds **Bootstrap 5.3.6** to the existing React + Vite frontend, keeping the original SakloloPH visual identity and UI behavior.

## Implemented Bootstrap components

| Existing interface | Bootstrap 5 implementation | Appearance preservation |
| --- | --- | --- |
| Resident/admin action buttons | `btn`, `btn-primary`, `btn-outline-primary` | Original `primary`/`outline` rules |
| Login, request, center, inventory forms | `form-control`, `form-select` | Existing branded field selectors |
| Sidebar navigation | `nav`, `nav-link` | Original blue sidebar and mobile navigation |
| Dashboard stats and panels | `card` | Existing cards, padding, colors and dimensions |
| Request/inventory data tables | `table`, `table-responsive` | Original compact table styling |
| Status indicators | `badge` | Existing blue/gold/green status pills |
| Alerts | `alert`, `alert-danger`, `alert-success` | Existing error/success palettes |
| Evacuation occupancy bar | `progress`, `progress-bar` | Original gradient/height |
| Request/center/inventory dialog | `modal`, `modal-dialog`, `modal-content`, `modal-header`, `modal-footer` | Original overlay layout and spacing |

Bootstrap CSS is locally vendored at `frontend/src/vendor/bootstrap.min.css`, with its MIT license. This avoids runtime CDN dependencies. It is loaded **before** `frontend/src/style.css`. `bootstrap: 5.3.6` is also pinned in `package.json` for a clear dependency record. The app deliberately does not use the Bootstrap JavaScript bundle; its dialog state and event lifecycle remain managed by React.

## Verification performed during migration

- `node scripts/check-bootstrap.mjs`: PASS — Bootstrap source, component classes, import order, color palette and logos
- TypeScript compiler JSX parser (`transpileModule` on the existing `main.jsx`): PASS — no syntax diagnostics
- Automated Chromium CSS visual comparison of representative login, dashboard and modal markup at 1280×800 and 390×844: PASS — identical screenshots in six comparisons
- The original Java backend and logo assets were not modified.

The visual checks compare representative static UI fixtures, not the running React application. The full `npm run build`, backend integration suite, and interactive browser tests should still be run locally; network access to the npm registry was unavailable in the packaging environment.

## Run locally

```bash
cd frontend
npm install
npm run test:bootstrap
npm run build
npm run dev
```

The database/backend start procedure in the README is unchanged. Before submission, open both user roles and test desktop and mobile layouts against the original ZIP.
