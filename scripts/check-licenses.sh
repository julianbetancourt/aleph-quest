#!/usr/bin/env bash
set -euo pipefail

LICENSE_FILE="public/assets/LICENSES.md"

if [[ ! -f "$LICENSE_FILE" ]]; then
  echo "ERROR: $LICENSE_FILE is missing. Every asset source must be recorded."
  exit 1
fi

LINES=$(wc -l < "$LICENSE_FILE")
if (( LINES < 5 )); then
  echo "ERROR: $LICENSE_FILE has only $LINES lines. Expected at least 5."
  exit 1
fi

echo "OK: $LICENSE_FILE present with $LINES lines."
