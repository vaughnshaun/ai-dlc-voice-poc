#!/usr/bin/env bash

set -euo pipefail

npm run dev:backend &
backend_pid=$!

npm run dev:frontend &
frontend_pid=$!

cleanup() {
  kill "$backend_pid" "$frontend_pid" 2>/dev/null || true
}

trap cleanup EXIT INT TERM
wait
