#!/usr/bin/env bash
# Serves the built release and checks the page answers.
set -euo pipefail
ENVIRONMENT="${1:?environment}"
VERSION="${APP_VERSION:?APP_VERSION}"
APP_ENV="${ENVIRONMENT}" npm run build --silent
PORT=8100 node src/main.js & WEB=$!
trap 'kill ${WEB}' EXIT
for _ in $(seq 1 20); do curl -sf http://localhost:8100/ >/dev/null && break; sleep 0.5; done
curl -sf http://localhost:8100/ | grep -q 'Vivero'
curl -sf http://localhost:8100/config.js | grep -F "${VERSION}"
echo "Smoke test of vivero-web ${VERSION} in ${ENVIRONMENT}: OK"
