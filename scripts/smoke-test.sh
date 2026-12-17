#!/usr/bin/env bash
# Serves the release and, when the API's version is given (PEERS="vivero-api=v1.2.0"),
# runs that API too and checks both together.
set -euo pipefail
ENVIRONMENT="${1:?environment}"
VERSION="${APP_VERSION:?APP_VERSION}"
npm run build --silent
PORT=8100 node src/serve.js & WEB=$!
API=""
trap 'kill ${WEB} ${API}' EXIT
for _ in $(seq 1 20); do curl -sf http://localhost:8100/ >/dev/null && break; sleep 0.5; done
curl -sf http://localhost:8100/ | grep -q 'Vivero'
curl -sf http://localhost:8100/app.js >/dev/null
API_VERSION="$(printf '%s\n' "${PEERS:-}" | tr ', ' '\n\n' | sed -n 's/^vivero-api=//p' | head -1)"
if [ -n "${API_VERSION}" ]; then
  git clone --quiet --depth 1 --branch "${API_VERSION}" "${GITHUB_SERVER_URL:-https://github.com}/${GITHUB_REPOSITORY_OWNER:-juananmora}/vivero-api.git" /tmp/vivero-api
  (cd /tmp/vivero-api && APP_VERSION="${API_VERSION}" PORT=3100 exec node src/main.js) & API=$!
  for _ in $(seq 1 20); do curl -sf http://localhost:3100/health >/dev/null && break; sleep 0.5; done
  node --input-type=module -e "
    import { loadPlants, plantCard } from './src/catalog.js';
    const plants = await loadPlants('http://localhost:3100');
    if (!plants.length || !plants.map(plantCard).join('').includes('class=\"card\"')) process.exit(1);
    console.log('web ${VERSION} + api ${API_VERSION}: ' + plants.length + ' plants rendered');
  "
fi
echo "Smoke test of vivero-web ${VERSION} in ${ENVIRONMENT}: OK"
