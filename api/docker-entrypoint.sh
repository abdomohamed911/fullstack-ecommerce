#!/bin/sh
set -e

if [ "${SEED_ON_START:-0}" = "1" ]; then
  echo "[entrypoint] seeding the catalogue"
  node dist/scripts/seed.js
fi

exec node dist/index.js
