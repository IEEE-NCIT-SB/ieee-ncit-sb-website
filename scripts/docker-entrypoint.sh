#!/bin/sh
set -eu

# Run idempotent schema sync and optional initial admin bootstrap before
# starting Next.js. Set AUTO_DB_SYNC=false to skip on startup (e.g. in
# multi-replica deployments with a separate release migration job).
if [ "${AUTO_DB_SYNC:-true}" != "false" ] && [ -n "${DATABASE_URL:-}" ]; then
  echo "[entrypoint] Syncing database schema with drizzle-kit push..."
  (
    cd /app/tooling
    ./node_modules/.bin/drizzle-kit push --config=/app/tooling/drizzle.config.ts
  )
  echo "[entrypoint] Database schema is in sync."

  if [ -n "${ADMIN_EMAIL:-}" ] && [ -n "${ADMIN_PASSWORD:-}" ]; then
    echo "[entrypoint] Ensuring initial admin user (${ADMIN_EMAIL}) exists..."
    (
      cd /app/tooling
      USER_EMAIL="${ADMIN_EMAIL}" \
      USER_PASSWORD="${ADMIN_PASSWORD}" \
      USER_NAME="${ADMIN_NAME:-IEEE NCIT Admin}" \
      USER_ROLE="admin" \
      ./node_modules/.bin/tsx /app/tooling/scripts/create-admin.ts --if-missing
    )
  fi
else
  echo "[entrypoint] Skipping automatic DB sync (AUTO_DB_SYNC=${AUTO_DB_SYNC:-true})."
fi

exec node server.js
