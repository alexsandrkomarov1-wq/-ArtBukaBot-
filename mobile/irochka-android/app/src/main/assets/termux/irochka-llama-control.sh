#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail
ACTION="${1:-start}"
STATE_DIR="$HOME/.irochka-runtime"
PID_FILE="$STATE_DIR/llama-server.pid"
MODEL_PATH_FILE="$STATE_DIR/model.path"
SERVER_PATH_FILE="$STATE_DIR/server.path"
LOG_FILE="$STATE_DIR/llama-server.log"
mkdir -p "$STATE_DIR"
resolve_server() {
 local candidate
 for candidate in "$PREFIX/bin/llama-server-snapdragon" "$PREFIX/bin/llama-server" "$PREFIX/lib/node_modules/@mmmbuto/llama-cpp-termux-snapdragon/libexec/llama-server"; do
  if [ -f "$candidate" ] && [ -x "$candidate" ]; then printf '%s\n' "$candidate";return 0;fi
 done
 for candidate in "$PREFIX"/bin/llama-server*; do
  if [ -f "$candidate" ] && [ -x "$candidate" ]; then printf '%s\n' "$candidate";return 0;fi
 done
 return 1
}
resolve_model() {
 local configured="" root="" candidate="" size=0 best_size=0 best=""
 # Prefer the exact Qwen file already installed for this device. The model stays
 # on Termux's local app storage; no download, copy, or network lookup is done.
 if [ -s "$MODEL_PATH_FILE" ]; then
  IFS= read -r configured < "$MODEL_PATH_FILE" || true
  if [ -n "$configured" ] && [ -s "$configured" ]; then printf '%s\n' "$configured";return 0;fi
 fi
 configured="$HOME/models/qwen2.5-1.5b-instruct-q4_k_m.gguf"
 if [ -s "$configured" ]; then
  printf '%s\n' "$configured" > "$MODEL_PATH_FILE"
  printf '%s\n' "$configured"
  return 0
 fi
 for root in "$HOME/models" "$HOME/storage/shared/Models" "$HOME/storage/shared/Download" "$HOME/storage/shared/Downloads"; do
  [ -d "$root" ] || continue
  while IFS= read -r -d '' candidate; do
   case "${candidate##*/}" in *mmproj*|*clip*|*whisper*|*tts*|*audio*|*embed*|*rerank*) continue;; esac
   size="$(stat -c '%s' "$candidate" 2>/dev/null || echo 0)"
   if [ "$size" -gt "$best_size" ]; then best_size="$size";best="$candidate";fi
  done < <(find "$root" -type f -iname '*.gguf' -size +128M -print0 2>/dev/null)
 done
 [ -n "$best" ] || return 1
 printf '%s\n' "$best" > "$MODEL_PATH_FILE"
 printf '%s\n' "$best"
}
process_matches() {
 local pid="$1" model="$2" server="$3"
 [ -r "/proc/$pid/cmdline" ] || return 1
 local cmdline server_name
 cmdline="$(tr '\000' ' ' < "/proc/$pid/cmdline" 2>/dev/null || true)"
 server_name="${server##*/}"
 case "$cmdline" in *"$server_name"*"$model"*) return 0;; *) return 1;; esac
}
case "$ACTION" in
 start)
  SERVER="$(resolve_server)" || { echo "Не найден установленный llama-server в $PREFIX/bin. Ничего не установлено и не скачано.";exit 2; }
  MODEL="$(resolve_model)" || { echo "В локальных папках моделей не найдена GGUF-модель. Ничего не скачано и не заменено.";exit 3; }
  if [ -s "$PID_FILE" ]; then
   PID="$(cat "$PID_FILE" 2>/dev/null || true)"
   if [ -n "$PID" ] && kill -0 "$PID" 2>/dev/null; then
    SAVED_SERVER=""
    [ -s "$SERVER_PATH_FILE" ] && IFS= read -r SAVED_SERVER < "$SERVER_PATH_FILE" || true
    if [ -n "$SAVED_SERVER" ] && process_matches "$PID" "$MODEL" "$SAVED_SERVER"; then echo "Ирочка: собственный локальный runtime уже запущен.";exit 0;fi
    echo "PID занят другим или ранее выбранным процессом. Не изменяю его; сначала проверьте состояние runtime.";exit 4
   fi
   rm -f "$PID_FILE"
  fi
  # Keep Termux and Snapdragon package libraries visible to the Android linker.
  nohup env LD_LIBRARY_PATH="$PREFIX/lib:$PREFIX/lib/node_modules/@mmmbuto/llama-cpp-termux-snapdragon/libexec${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}" "$SERVER" --model "$MODEL" --ctx-size 2048 --threads 4 --host 127.0.0.1 --port 8080 >"$LOG_FILE" 2>&1 </dev/null &
  PID="$!"
  printf '%s\n' "$PID" > "$PID_FILE"
  printf '%s\n' "$SERVER" > "$SERVER_PATH_FILE"
  echo "Ирочка: обнаружены движок ${SERVER##*/} и локальная модель $(basename "$MODEL"), PID $PID."
  ;;
 stop)
  if [ ! -s "$PID_FILE" ] || [ ! -s "$SERVER_PATH_FILE" ]; then echo "Нет полного набора метаданных собственного процесса; чужие процессы не трогаю.";exit 0;fi
  PID="$(cat "$PID_FILE" 2>/dev/null || true)"
  MODEL=""
  SERVER=""
  [ -s "$MODEL_PATH_FILE" ] && IFS= read -r MODEL < "$MODEL_PATH_FILE" || true
  [ -s "$SERVER_PATH_FILE" ] && IFS= read -r SERVER < "$SERVER_PATH_FILE" || true
  case "$PID" in ''|*[!0-9]*) rm -f "$PID_FILE" "$SERVER_PATH_FILE";echo "PID-файл повреждён; процессы не тронуты.";exit 0;;esac
  if [ -z "$MODEL" ] || [ -z "$SERVER" ] || ! kill -0 "$PID" 2>/dev/null || ! process_matches "$PID" "$MODEL" "$SERVER"; then
   rm -f "$PID_FILE" "$SERVER_PATH_FILE";echo "Собственный процесс не подтверждён; чужие процессы не тронуты.";exit 0
  fi
  kill -TERM "$PID" 2>/dev/null || true
  for _ in 1 2 3 4 5 6 7 8 9 10; do kill -0 "$PID" 2>/dev/null || break;sleep 1;done
  if kill -0 "$PID" 2>/dev/null && process_matches "$PID" "$MODEL" "$SERVER"; then kill -KILL "$PID" 2>/dev/null || true;fi
  rm -f "$PID_FILE" "$SERVER_PATH_FILE"
  echo "Ирочка: остановлен только собственный процесс локальной модели."
  ;;
 *) echo "Использование: bash -s -- start|stop";exit 64;;
esac
