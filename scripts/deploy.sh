#!/usr/bin/env bash
# Simulated deployment: builds the site of the release and "publishes" it.
set -euo pipefail
ENVIRONMENT="${1:?environment}"
VERSION="${APP_VERSION:?APP_VERSION}"
APP_ENV="${ENVIRONMENT}" npm run build --silent
echo "Uploading $(ls dist | wc -l) files to the ${ENVIRONMENT} CDN (simulated)"
sleep 2
echo "Invalidating the ${ENVIRONMENT} cache (simulated)"
echo "vivero-web ${VERSION} deployed to ${ENVIRONMENT}"
