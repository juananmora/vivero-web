#!/usr/bin/env bash
# Simulated deployment: builds the site with the environment's settings and "publishes" it.
set -euo pipefail
ENVIRONMENT="${1:?environment}"
VERSION="${APP_VERSION:?APP_VERSION}"
npm run build --silent
cat > dist/config.js <<CONFIG
window.VIVERO_CONFIG = { apiUrl: 'https://api.${ENVIRONMENT}.vivero.example', version: '${VERSION}', environment: '${ENVIRONMENT}' };
CONFIG
echo "Uploading $(ls dist | wc -l) files to the ${ENVIRONMENT} CDN (simulated)"
sleep 2
echo "Invalidating the ${ENVIRONMENT} cache (simulated)"
echo "vivero-web ${VERSION} deployed to ${ENVIRONMENT}"
