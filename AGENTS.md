# vivero-web

Web front of the Vivero plant catalogue: static HTML, CSS and ES modules, no dependencies.
It reads `GET /api/plants` from vivero-api (URL in `config.js`).

- `npm test`: unit tests; writes `reports/junit.xml` and `reports/lcov.info`.
- `npm run build && npm start`: serves `dist/` on `PORT` (8080).
- Page in `public/`, logic in `src/`, tests in `test/*.test.js`.
- Spec Kit: `.specify/memory/constitution.md`, templates in `.specify/templates/`, one folder per feature in `specs/`.
- `scripts/deploy.sh` and `scripts/smoke-test.sh` are what the deployment pipelines run.
