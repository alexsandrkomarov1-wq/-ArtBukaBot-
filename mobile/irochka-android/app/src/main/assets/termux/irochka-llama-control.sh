#!/data/data/com.termux/files/usr/bin/bash
set -eu
ACTION="${1:-start}"
SERVER="$PREFIX/bin/llama-server-snapdragon"
MODEL="$HOME/models/qwen2.5-1.5b-instruct-q4_k_m.gguf"
STATE_DIR="$HOME/.irochka-runtime"
PID_FILE="$STATE_DIR/llama-server.pid"
LOG_FILE="$STATE_DIR/llama-server.log"
mkdir -p "$STATE_DIR"
process_matches() {
 local pid="$1"
 [ -r "/proc/$pid/cmdline" ] || return 1
 local cmdline
 cmdline="$(tr '\000' ' ' < "/proc/$pid/cmdline" 2>/dev/null || true)"
 case "$cmdline" in *llama-server-snapdragon*"$MODEL"*) return 0;; *) return 1;; esac
}
case "$ACTION" in
 start)
  [ -x "$SERVER" ] || { echo "Не найден llama-server-snapdragon: $SERVER";exit 2; }
  [ -s "$MODEL" ] || { echo "Не найдена установленная модель: $MODEL";exit 3; }
  if [ -s "$PID_FILE" ]; then
   PID="$(cat "$PID_FILE" 2>/dev/null || true)"
   if [ -n "$PID" ] && kill -0 "$PID" 2>/dev/null && process_matches "$PID"; then echo "Ирочка: модель уже запущена.";exit 0;fi
   rm -f "$PID_FILE"
  fi
  nohup env LD_LIBRARY_PATH="$PREFIX/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}" "$SERVER" --model "$MODEL" --ctx-size 2048 --threads 4 --host 127.0.0.1 --port 8080 >"$LOG_FILE" 2>&1 </dev/null &
  PID="$!"
  printf '%s\n' "$PID" > "$PID_FILE"
  echo "Ирочка: запускаю существующую Qwen 2.5, PID $PID."
  ;;
 stop)
  if [ ! -s "$PID_FILE" ]; then echo "Нет собственного PID-файла; чужие процессы не трогаю.";exit 0;fi
  PID="$(cat "$PID_FILE" 2>/dev/null || true)"
  case "$PID" in ''|*[!0-9]*) rm -f "$PID_FILE";echo "PID-файл повреждён; процессы не тронуты.";exit 0;;esac
  if ! kill -0 "$PID" 2>/dev/null || ! process_matches "$PID"; then rm -f "$PID_FILE";echo "Собственный процесс уже завершён; чужие процессы не тронуты.";exit 0;fi
  kill -TERM "$PID" 2>/dev/null || true
  for _ in 1 2 3 4 5 6 7 8 9 10; do kill -0 "$PID" 2>/dev/null || break;sleep 1;done
  if kill -0 "$PID" 2>/dev/null && process_matches "$PID"; then kill -KILL "$PID" 2>/dev/null || true;fi
  rm -f "$PID_FILE"
  echo "Ирочка: собственный процесс модели остановлен."
  ;;
 *) echo "Использование: bash -s -- start|stop";exit 64;;
esac
