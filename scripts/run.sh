#!/usr/bin/env bash
# Runs Storybook and the site in the background: start | stop | status | logs. The PIDs and the logs are in .run/.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p .run
export STORYBOOK_PORT="${STORYBOOK_PORT:-6020}"
SITE_PORT="${SITE_PORT:-6021}"

port() { if [[ $1 == site ]]; then echo "$SITE_PORT"; else echo "$STORYBOOK_PORT"; fi; }
running() { [[ -f .run/$1.pid ]] && kill -0 "$(cat ".run/$1.pid")" 2>/dev/null; }
# The port of the process that runs. It can be another one than the port of this call.
address() { echo "http://localhost:$(cat ".run/$1.port" 2>/dev/null || port "$1")"; }

launch() {
  if [[ $1 == site ]]; then exec setsid node node_modules/vite/bin/vite.js site --port "$SITE_PORT" --strictPort
  else exec setsid npm run storybook; fi
}

start() {
  if running "$1"; then echo "$1 already running on $(address "$1") (pid $(cat ".run/$1.pid"))"; return; fi
  launch "$1" >".run/$1.log" 2>&1 </dev/null &
  echo $! >".run/$1.pid"
  port "$1" >".run/$1.port"
  for _ in $(seq 1 60); do
    running "$1" || { echo "$1 failed to start, see .run/$1.log"; tail -20 ".run/$1.log"; return 1; }
    if curl -fs "$(address "$1")" >/dev/null 2>&1; then echo "$1 running on $(address "$1")"; return; fi
    sleep 1
  done
  echo "$1 still starting, see .run/$1.log"
}

stop() {
  if running "$1"; then kill -- -"$(cat ".run/$1.pid")" 2>/dev/null || kill "$(cat ".run/$1.pid")"; echo "$1 stopped"; else echo "$1 not running"; fi
  rm -f ".run/$1.pid" ".run/$1.port"
}

status() { if running "$1"; then echo "$1: running on $(address "$1") (pid $(cat ".run/$1.pid"))"; else echo "$1: stopped"; fi; }

case "${1:-status}" in
  start)
    # The site reads the fonts from the build.
    [[ -f dist/fonts.css ]] || npm run build
    failed=0
    start storybook || failed=1
    start site || failed=1
    exit $failed ;;
  stop) stop storybook; stop site ;;
  status) status storybook; status site ;;
  logs) tail -F .run/storybook.log .run/site.log ;;
  *) echo "usage: $0 start|stop|status|logs"; exit 2 ;;
esac
