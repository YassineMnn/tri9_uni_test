# MongoDB Replica Set Security

The MongoDB replica set uses a private keyfile for internal member authentication.

## Keyfile requirements

- Generate a unique random keyfile locally.
- Use the same keyfile on all replica set members.
- Set restrictive permissions (read-only for the MongoDB process).
- Never commit replica.key or replica-linux.key to Git.
- Never share the keyfile publicly.

## Local files

The following files are intentionally excluded from Git:

- replica.key
- replica-linux.key

Generate and configure these files locally before enabling MongoDB authentication.
