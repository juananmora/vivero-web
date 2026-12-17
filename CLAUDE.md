# vivero-web

Web front of the Vivero plant catalogue: static HTML, CSS and ES modules, no dependencies. It reads `GET /api/plants` from vivero-api (through its own server: `/api/*` is forwarded to `API_UPSTREAM`).

## Commands

- `npm test`: unit tests; writes `reports/junit.xml` and `reports/lcov.info`.
- `npm run build && npm start`: serves `dist/` on `PORT` (8080).

## Layout

- Page in `public/`, logic in `src/`, tests in `test/*.test.js`.
- `compose.yaml`: how the component runs in an environment (`APP_VERSION`, `APP_ENV`).
- `scripts/deploy.sh <env>` and `scripts/smoke-test.sh <env>`: what the deployment pipelines run.

## How changes are made (OpenSpec)

Each change is one OpenSpec change in `openspec/changes/<slug>/` (proposal.md, specs deltas, tasks.md),
archived into `openspec/specs/` before the pull request. Agent reports live in `reports/iter-<N>/`.

Rules: no runtime dependencies; new behaviour arrives with unit tests (80 % line coverage at least);
escape what is rendered and validate what is received; never commit secrets; one feature per pull request.
A release is a tag `vX.Y.Z`; deployments only install released versions.

Agents: `dlv-orchestrator` (spec and plan), `dlv-frontend-engineer` (implementation), `dlv-qa-engineer` (tests),
`dlv-security-engineer` (security gate), `dlv-reviewer` (independent review).
