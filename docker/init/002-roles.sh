#!/bin/sh
(
set -eu
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" -v app="$POSTGRES_APP_PASSWORD" -v repl="$REPLICATION_PASSWORD" <<'SQL'
CREATE ROLE app_runtime LOGIN PASSWORD :'app';
CREATE ROLE replicator LOGIN REPLICATION PASSWORD :'repl';
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO app_runtime;
GRANT SELECT,INSERT,UPDATE ON users,trips,bookings TO app_runtime;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO app_runtime;
SQL
printf '\nhost replication replicator samenet scram-sha-256\n' >> "$PGDATA/pg_hba.conf"
)
