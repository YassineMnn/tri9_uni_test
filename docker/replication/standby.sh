#!/bin/sh
set -eu

PGDATA="${PGDATA:-/var/lib/postgresql/data}"
PASSFILE="/var/lib/postgresql/.pgpass"

# Keep the password file available for PostgreSQL recovery.
printf 'postgres:5432:replication:replicator:%s\n' "$REPLICATION_PASSWORD" > "$PASSFILE"
chown postgres:postgres "$PASSFILE"
chmod 600 "$PASSFILE"
export PGPASSFILE="$PASSFILE"

# Only copy the primary database on first initialization.
if [ ! -s "$PGDATA/PG_VERSION" ]; then
    chown -R postgres:postgres "$PGDATA"

    runner=$(command -v gosu || command -v su-exec)
    "$runner" postgres pg_basebackup \
        -h postgres \
        -p 5432 \
        -D "$PGDATA" \
        -U replicator \
        -Fp -Xs -P -R
fi

exec /usr/local/bin/docker-entrypoint.sh postgres
