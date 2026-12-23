---
layout: default
title: Отдельный ИИ · Вопросы и ответы
permalink: /ai/
description: Отдельный диалог с локальной Qwen3 в KOMAROVA_CORE.
---
<style>
.ai-room{max-width:900px;margin:2rem auto;color:#302b37}.ai-room h1{font:500 clamp(2rem,5vw,3rem) Georgia,serif}.ai-muted{color:#777080;line-height:1.65}.ai-panel{background:#fff;border:1px solid #e4dce9;border-radius:18px;padding:1.1rem;box-shadow:0 7px 22px rgba(49,38,64,.06)}.ai-status{display:inline-flex;padding:.4rem .75rem;border:1px solid #ded5e7;border-radius:999px;font-size:.8rem;background:#fff}.ai-status[data-state=ok]{color:#176b4a}.ai-status[data-state=error]{color:#a33}.ai-controls{display:flex;gap:.6rem;margin-top:1rem}.ai-controls textarea{flex:1;min-width:0;min-height:76px;padding:.8rem;border:1px solid #d9d0e0;border-radius:12px;font:inherit;resize:vertical}.ai-controls button,.ai-action{border:1px solid #d8cde2;background:#fff;color:#51465f;border-radius:11px;padding:.7rem .95rem;cursor:pointer}.ai-controls .primary{background:#66517d;color:#fff;border-color:#66517d}.ai-answer{min-height:130px;margin-top:1rem;padding:1rem;border-radius:12px;background:#faf8fc;white-space:pre-wrap;line-height:1.65;overflow-wrap:anywhere}.ai-note{font-size:.78rem;color:#777080;line-height:1.6}.ai-actions{display:flex;gap:.5rem;flex-wrap:wrap;margin-top:.8rem}@media(max-width:600px){.ai-controls{flex-direction:column}.ai-controls button{min-height:44px}}
</style>
<section class="ai-room">
<p class="eyebrow">KOMAROVA_CORE · ЛОКАЛЬНЫЙ ИИ</p>
<h1>Локальный мозг Иры</h1>
<p class="ai-muted">Диалог с локальной моделью, работающей на этом устройстве. Модель не требует облачного ИИ или платного API. В Windows-приложении используется встроенный локальный канал; в обычном браузере запускается отдельный loopback-мост.</p>
<div class="ai-panel">
<p><span class="ai-status" id="ai-status" data-state="wait">Проверяю локальную модель…</span></p>
<p class="ai-note" id="ai-connection">Браузерный мост: 127.0.0.1:8766 · модель: 127.0.0.1:8080.</p>
<div class="ai-answer" id="ai-answer" aria-live="polite">Здесь появятся ответы локальной модели.</div>
<div class="ai-controls"><textarea id="ai-prompt" maxlength="4000" placeholder="Напишите вопрос Ирочке…"></textarea><button class="primary" id="ai-send" type="button">Отправить</button></div>
<div style="margin-top:.8rem;padding:.8rem;border:1px solid #e4dce9;border-radius:12px;background:#faf8fc">
<label for="ira-ai-mode"><strong>Режим ИИ</strong></label>
<select id="ira-ai-mode" style="display:block;width:100%;margin:.4rem 0;padding:.6rem;border:1px solid #d8cde2;border-radius:9px">
<option value="auto" selected>Авто · локально, затем интернет с согласием</option>
<option value="local">Локально · только этот компьютер</option>
<option value="internet">Интернет · облачная модель</option>
</select>
<label style="display:block;font-size:.8rem;margin:.5rem 0"><input id="ira-ai-cloud-consent" type="checkbox"> Я разрешаю отправить только это сообщение внешнему ИИ-провайдеру. История диалога не отправляется.</label>
<button id="ira-ai-google-signin" type="button" class="ai-action" hidden>Подключить Google для интернет-режима</button>
<div id="ira-ai-google-button" style="margin-top:.45rem"></div>
<p id="ira-ai-mode-status" class="ai-note">Проверяю доступность интернет-режима…</p>
</div>
<div class="ai-actions"><button class="ai-action" id="ai-check" type="button">Проверить подключение</button><button class="ai-action" id="ai-clear" type="button">Очистить диалог</button><button class="ai-action" id="ai-speak" type="button">Озвучить ответ</button></div>
<p class="ai-note" id="ai-model-note">Модель ещё не определена.</p>
</div>
<p class="ai-note"><strong>Первый запуск в браузере:</strong> скачайте скрипт ниже и откройте его через PowerShell 7. Он сам запустит локальную модель с диска E: (если она ещё не работает), дождётся готовности и включит мост. Окно PowerShell нужно оставить открытым. Остановка: Ctrl+C.</p>
<p><a download href="{{ '/tools/local-ai-bridge.ps1' | relative_url }}">Скачать и запустить локальный ИИ-мост</a> · <a href="{{ '/assistant/' | relative_url }}">Вернуться к Ирочке</a></p>
</section>
<script src="{{ '/assets/js/ira-ai-mode.js' | relative_url }}?v=20261223-ai-mode-5" defer></script>
<script src="{{ '/assets/js/ira-page-context.js' | relative_url }}?v=20261223-page-context-3" defer></script>
<script src="{{ '/assets/js/local-ai-chat.js' | relative_url }}?v=20261223-page-context-3" defer></script>
