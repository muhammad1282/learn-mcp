#!/bin/sh
# Text rules cannot prove runtime isolation, dynamic SQL or permissions. Pair this with the database tests.
set -eu
cd "$(dirname "$0")/.."
exec node scripts/check-architecture.mjs "$@"
