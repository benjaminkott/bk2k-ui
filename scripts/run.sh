#!/usr/bin/env bash
# Runs Storybook in the background: start | stop | status | logs. PID and log live in .run/.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p .run
PORT="${STORYBOOK_PORT:-6020}"
PID=.run/storybook.pid
PORT_FILE=.run/storybook.port
LOG=.run/storybook.log

running() { [[ -f $PID ]] && kill -0 "$(cat $PID)" 2>/dev/null; }

case "${1:-status}" in
  start)
    if running; then echo "storybook already running on http://localhost:$PORT (pid $(cat $PID))"; exit 0; fi
    STORYBOOK_PORT=$PORT setsid npm run storybook >"$LOG" 2>&1 &
    echo $! >"$PID"
    echo "$PORT" >"$PORT_FILE"
    for _ in $(seq 1 60); do
      if curl -fs "http://localhost:$PORT" >/dev/null 2>&1; then echo "storybook running on http://localhost:$PORT"; exit 0; fi
      running || { echo "storybook failed to start, see $LOG"; tail -20 "$LOG"; exit 1; }
      sleep 1
    done
    echo "storybook still starting, see $LOG" ;;
  stop)
    if running; then kill -- -"$(cat $PID)" 2>/dev/null || kill "$(cat $PID)"; echo "storybook stopped"; else echo "storybook not running"; fi
    rm -f "$PID" "$PORT_FILE" ;;
  status)
    if running; then echo "storybook: running on http://localhost:$PORT (pid $(cat $PID))"; else echo "storybook: stopped"; fi ;;
  logs)
    tail -f "$LOG" ;;
  *) echo "usage: $0 start|stop|status|logs"; exit 2 ;;
esac
