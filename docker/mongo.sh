#!/bin/bash
set -eu
printf '%s\n' "$MONGO_KEY" >/tmp/internal.key
chown mongodb:mongodb /tmp/internal.key
chmod 400 /tmp/internal.key
if [ -f /setup.js ]; then
  (
    until mongosh --quiet --host 127.0.0.1 /setup.js; do sleep 5; done
  ) &
fi
exec docker-entrypoint.sh mongod --replSet rs0 --bind_ip_all --keyFile /tmp/internal.key
