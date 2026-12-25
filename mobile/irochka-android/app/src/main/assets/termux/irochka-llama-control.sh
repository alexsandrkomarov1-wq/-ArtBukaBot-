#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail
ACTION="${1:-start}"
SERVER="$PREFIX/bin/llama-server-snapdragon"
STATE_DIR="$HOME/.irochka-runtime"
PID_FILE="$STATE_DIR/llama-server.pid"
MODEL_PATH_FILE="$STATE_DIR/model.path"
LOG_FILE="$STATE_DIR/llama-server.log"
mkdir -p "$STATE_DIR"
resolve_model() {
 local configured="" candidate="" size=0 best_size=0 best=""
 if [ -s "$MODEL_PATH_FILE" ]; then
  IFS= read -r configured < "$MODEL_PATH_FILE" || true
  if [ -n "$configured" ] && [ -s "$configured" ]; then printf '%s\n' "$configured";return 0;fi
 fi
 while IFS= read -r -d '' candidate; do
  case "${candidate##*/}" in *mmproj*|*clip*|*whisper*|*tts*|*audio*|*embed*|*rerank*) continue;; esac
  size="$(stat -c '%s' "$candidate" 2>/dev/null || echo 0)"
  if [ "$size" -gt "$best_size" ]; then best_size="$size";best="$candidate";fi
 done < <(find "$HOME/models" -type f -iname '*.gguf' -size +128M -print0 2>/dev/null)
 [ -n "$best" ] || return 1
 printf '%s\n' "$best" > "$MODEL_PATH_FILE"
 printf '%s\n' "$best"
}
process_matches() {
 local pid="$1" model="$2"
 [ -r "/proc/$pid/cmdline" ] || return 1
 local cmdline
 cmdline="$(tr '\000' ' ' < "/proc/$pid/cmdline" 2>/dev/null || true)"
 case "$cmdline" in *llama-server-snapdragon*"$model"*) return 0;; *) return 1;; esac
}
case "$ACTION" in
 start)
  [ -x "$SERVER" ] || { echo "Не найден установленный llama-server-snapdragon: $SERVER";exit 2; }
  MODEL="$(resolve_model)" || { echo "В $HOME/models не найдено доступной GGUF-модели. Ничего не скачано и не заменено.";exit 3; }
  if [ -s "$PID_FILE" ]; then
   PID="$(cat "$PID_FILE" 2>/dev/null || true)"
   if [ -n "$PID" ] && kill -0 "$PID" 2>/dev/null; then
    if process_matches "$PID" "$MODEL"; then echo "Ирочка: собственный локальный runtime уже запущен.";exit 0;fi
    echo "PID занят другим или ранее выбранным процессом. Не изменяю его; сначала проверьте состояние runtime.";exit 4
   fi
   rm -f "$PID_FILE"
  fi
  nohup env LD_LIBRARY_PATH="$PREFIX/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}" "$SERVER" --model "$MODEL" --ctx-size 2048 --threads 4 --host 127.0.0.1 --port 8080 >"$LOG_FILE" 2>&1 </dev/null &
  PID="$!"
  printf '%s\n' "$PID" > "$PID_FILE"
  echo "Ирочка: запускаю установленную локальную модель $(basename "$MODEL"), PID $PID."
  ;;
 stop)
  if [ ! -s "$PID_FILE" ]; then echo "Нет собственного PID-файла; чужие процессы не трогаю.";exit 0;fi
  PID="$(cat "$PID_FILE" 2>/dev/null || true)"
  MODEL=""
  if [ -s "$MODEL_PATH_FILE" ]; then IFS= read -r MODEL < "$MODEL_PATH_FILE" || true;fi
  case "$PID" in ''|*[!0-9]*) rm -f "$PID_FILE";echo "PID-файл повреждён; процессы не тронуты.";exit 0;;esac
  if [ -z "$MODEL" ] || ! kill -0 "$PID" 2>/dev/null || ! process_matches "$PID" "$MODEL"; then
   rm -f "$PID_FILE";echo "Собственный процесс не подтверждён; чужие процессы не тронуты.";exit 0
  fi
  kill -TERM "$PID" 2>/dev/null || true
  for _ in 1 2 3 4 5 6 7 8 9 10; do kill -0 "$PID" 2>/dev/null || break;sleep 1;done
  if kill -0 "$PID" 2>/dev/null && process_matches "$PID" "$MODEL"; then kill -KILL "$PID" 2>/dev/null || true;fi
  rm -f "$PID_FILE"
  echo "Ирочка: собственный процесс локальной модели остановлен."
  ;;
 *) echo "Использование: bash -s -- start|stop";exit 64;;
esac
