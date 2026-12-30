#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail

ACTION="\${1:-start}"
STATE_DIR="$HOME/.irochka-vision-runtime"
PID_FILE="$STATE_DIR/vision-server.pid"
MODEL_FILE="$STATE_DIR/model.path"
MMPROJ_FILE="$STATE_DIR/mmproj.path"
SERVER_FILE="$STATE_DIR/server.path"
LOG_FILE="$STATE_DIR/vision-server.log"
PORT=8081
mkdir -p "$STATE_DIR"

resolve_server() {
  local candidate
  for candidate in "$PREFIX/bin/llama-server-snapdragon" "$PREFIX/bin/llama-server" "$PREFIX/lib/node_modules/@mmmbuto/llama-cpp-termux-snapdragon/libexec/llama-server"; do
    if [ -x "$candidate" ]; then printf '%s\n' "$candidate"; return 0; fi
  done
  for candidate in "$PREFIX"/bin/llama-server*; do
    if [ -x "$candidate" ]; then printf '%s\n' "$candidate"; return 0; fi
  done
  return 1
}

resolve_model_pair() {
  local root candidate directory mmproj size best_size=0 best_model="" best_mmproj=""
  if [ -s "$MODEL_FILE" ] && [ -s "$MMPROJ_FILE" ]; then
    IFS= read -r candidate < "$MODEL_FILE" || true
    IFS= read -r mmproj < "$MMPROJ_FILE" || true
    if [ -s "$candidate" ] && [ -s "$mmproj" ]; then printf '%s\n%s\n' "$candidate" "$mmproj"; return 0; fi
  fi
  for root in "$HOME/models" "$HOME/storage/shared/Models" "$HOME/storage/shared/Download" "$HOME/storage/shared/Downloads"; do
    [ -d "$root" ] || continue
    while IFS= read -r -d '' candidate; do
      case "\${candidate##*/}" in *mmproj*|*clip*|*whisper*|*tts*|*audio*|*embed*|*rerank*) continue ;; esac
      if ! printf '%s' "\${candidate##*/}" | grep -Eiq '(vision|(^|[-_.])vl([-_.]|$)|llava|minicpm|smolvlm)'; then continue; fi
      directory="$(dirname "$candidate")"
      mmproj="$(find "$directory" -maxdepth 1 -type f -iname 'mmproj*.gguf' -print -quit 2>/dev/null || true)"
      [ -n "$mmproj" ] && [ -s "$mmproj" ] || continue
      size="$(stat -c '%s' "$candidate" 2>/dev/null || echo 0)"
      if [ "$size" -gt "$best_size" ]; then best_size="$size"; best_model="$candidate"; best_mmproj="$mmproj"; fi
    done < <(find "$root" -type f -iname '*.gguf' -size +128M -print0 2>/dev/null)
  done
  [ -n "$best_model" ] && [ -n "$best_mmproj" ] || return 1
  printf '%s\n' "$best_model" > "$MODEL_FILE"
  printf '%s\n' "$best_mmproj" > "$MMPROJ_FILE"
  printf '%s\n%s\n' "$best_model" "$best_mmproj"
}

process_matches() {
  local pid="$1" model="$2" server="$3" cmdline
  [ -r "/proc/$pid/cmdline" ] || return 1
  cmdline="$(tr '\000' ' ' < "/proc/$pid/cmdline" 2>/dev/null || true)"
  [[ "$cmdline" == *"$server"* && "$cmdline" == *"$model"* && "$cmdline" == *"--port $PORT"* ]]
}

api_ready() {
  command -v curl >/dev/null 2>&1 && curl -fsS --max-time 2 "http://127.0.0.1:$PORT/v1/models" >/dev/null 2>&1
}

case "$ACTION" in
  start)
    if api_ready; then
      echo "Визуальный сервер уже отвечает на 127.0.0.1:$PORT; существующий процесс не изменён."
      exit 0
    fi
    if (echo >/dev/tcp/127.0.0.1/$PORT) >/dev/null 2>&1; then
      echo "Порт $PORT занят неизвестным процессом. Не останавливаю его."
      exit 1
    fi
    if [ -s "$PID_FILE" ] && [ -s "$MODEL_FILE" ] && [ -s "$SERVER_FILE" ]; then
      pid="$(cat "$PID_FILE")"; model="$(cat "$MODEL_FILE")"; server="$(cat "$SERVER_FILE")"
      if [[ "$pid" =~ ^[0-9]+$ ]] && process_matches "$pid" "$model" "$server"; then
        echo "Собственный визуальный сервер уже запускается (PID $pid)."
        exit 0
      fi
    fi
    server="$(resolve_server)" || { echo "Не найден установленный llama-server-snapdragon/llama-server."; exit 1; }
    pair="$(resolve_model_pair)" || { echo "Не найдена локальная GGUF vision-модель и соответствующий mmproj*.gguf. Текстовая Qwen 2.5 Instruct не подходит. Ничего не скачивал."; exit 1; }
    model="$(printf '%s\n' "$pair" | sed -n '1p')"
    mmproj="$(printf '%s\n' "$pair" | sed -n '2p')"
    help="$("$server" --help 2>&1 || true)"
    printf '%s' "$help" | grep -q -- '--mmproj' || { echo "Установленный llama-server не поддерживает --mmproj. Нужна сборка с мультимодальной поддержкой."; exit 1; }
    printf '%s' "$help" | grep -q -- '--port' || { echo "Установленный llama-server не поддерживает параметр --port."; exit 1; }
    export LD_LIBRARY_PATH="$PREFIX/lib:$PREFIX/lib/node_modules/@mmmbuto/llama-cpp-termux-snapdragon/libexec\${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
    printf '%s\n' "$server" > "$SERVER_FILE"
    nohup "$server" -m "$model" --mmproj "$mmproj" --host 127.0.0.1 --port "$PORT" -c 4096 -ngl "\${IROCHKA_VISION_N_GPU_LAYERS:-0}" > "$LOG_FILE" 2>&1 < /dev/null &
    pid=$!
    printf '%s\n' "$pid" > "$PID_FILE"
    echo "Запущен собственный визуальный сервер PID $pid."
    echo "Модель: $model"
    echo "Проектор: $mmproj"
    echo "Адрес: http://127.0.0.1:$PORT"
    ;;
  status)
    if api_ready; then curl -fsS --max-time 3 "http://127.0.0.1:$PORT/v1/models"; exit 0; fi
    echo "Визуальный сервер не отвечает на 127.0.0.1:$PORT."
    exit 1
    ;;
  stop)
    if [ ! -s "$PID_FILE" ] || [ ! -s "$MODEL_FILE" ] || [ ! -s "$SERVER_FILE" ]; then
      echo "Собственный PID визуального сервера не зарегистрирован. Ничего не останавливаю."
      exit 0
    fi
    pid="$(cat "$PID_FILE")"; model="$(cat "$MODEL_FILE")"; server="$(cat "$SERVER_FILE")"
    if [[ "$pid" =~ ^[0-9]+$ ]] && process_matches "$pid" "$model" "$server"; then
      kill "$pid"
      for _ in $(seq 1 15); do
        kill -0 "$pid" 2>/dev/null || break
        sleep 1
      done
      if kill -0 "$pid" 2>/dev/null; then echo "Сервер не подтвердил остановку; PID сохранён."; exit 1; fi
      rm -f "$PID_FILE"
      echo "Собственный визуальный сервер остановлен. Другие процессы не затронуты."
    else
      echo "PID больше не принадлежит зарегистрированному визуальному серверу. Ничего не останавливаю."
      rm -f "$PID_FILE"
    fi
    ;;
  *)
    echo "Использование: $0 start|status|stop"
    exit 2
    ;;
esac
