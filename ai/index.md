---
layout: default
title: Отдельный ИИ · Вопросы и ответы
permalink: /ai/
description: Отдельный интерфейс вопросов и ответов к локальной языковой модели KOMAROVA_CORE.
---
<style>
.ai-room{max-width:900px;margin:2rem auto;color:#302b37}.ai-room h1{font:500 clamp(2rem,5vw,3rem) Georgia,serif}.ai-muted{color:#777080;line-height:1.65}.ai-panel{background:#fff;border:1px solid #e4dce9;border-radius:18px;padding:1.1rem;box-shadow:0 7px 22px rgba(49,38,64,.06)}.ai-status{display:inline-flex;padding:.4rem .75rem;border:1px solid #ded5e7;border-radius:999px;font-size:.8rem;background:#fff}.ai-status[data-state=ok]{color:#176b4a}.ai-status[data-state=error]{color:#a33}.ai-controls{display:flex;gap:.6rem;margin-top:1rem}.ai-controls textarea{flex:1;min-width:0;min-height:76px;padding:.8rem;border:1px solid #d9d0e0;border-radius:12px;font:inherit;resize:vertical}.ai-controls button,.ai-action{border:1px solid #d8cde2;background:#fff;color:#51465f;border-radius:11px;padding:.7rem .95rem;cursor:pointer}.ai-controls .primary{background:#66517d;color:#fff;border-color:#66517d}.ai-answer{min-height:130px;margin-top:1rem;padding:1rem;border-radius:12px;background:#faf8fc;white-space:pre-wrap;line-height:1.65;overflow-wrap:anywhere}.ai-note{font-size:.78rem;color:#777080;line-height:1.6}.ai-actions{display:flex;gap:.5rem;flex-wrap:wrap;margin-top:.8rem}@media(max-width:600px){.ai-controls{flex-direction:column}.ai-controls button{min-height:44px}}
</style>
<section class="ai-room">
<p class="eyebrow">KOMAROVA_CORE · НЕЗАВИСИМЫЙ МОДУЛЬ</p>
<h1>ИИ · Вопросы и ответы</h1>
<p class="ai-muted">Это отдельный диалог с языковой моделью. Он не управляет аватаром Ирочки и не меняет её реплики. В Windows-приложении используется уже подключённый локальный мост; в обычном браузере нужен локальный мост на компьютере.</p>
<div class="ai-panel">
<p><span class="ai-status" id="ai-status" data-state="wait">Проверяю локальную модель…</span></p>
<p class="ai-note" id="ai-connection">Адрес локального моста: 127.0.0.1:8765. Модель работает на этом компьютере, запросы не отправляются в платный облачный ИИ.</p>
<div class="ai-answer" id="ai-answer" aria-live="polite">Здесь появятся ответы модели.</div>
<div class="ai-controls"><textarea id="ai-prompt" maxlength="4000" placeholder="Напишите вопрос языковой модели…"></textarea><button class="primary" id="ai-send" type="button">Отправить</button></div>
<div class="ai-actions"><button class="ai-action" id="ai-check" type="button">Проверить подключение</button><button class="ai-action" id="ai-clear" type="button">Очистить диалог</button><button class="ai-action" id="ai-speak" type="button">Озвучить ответ</button></div>
<p class="ai-note" id="ai-model-note">Модель ещё не определена.</p>
</div>
<p class="ai-note">Браузерный режим требует запустить локальный мост PowerShell на компьютере. Это ограничение безопасности браузера, а не неисправность самой модели. Мост принимает запросы только с этого сайта и слушает только loopback-интерфейс.</p>
<p><a href="{{ '/tools/local-ai-bridge.ps1' | relative_url }}">Скачать скрипт локального моста</a> · <a href="{{ '/assistant/' | relative_url }}">Вернуться к Ирочке</a></p>
</section>
<script src="{{ '/assets/js/local-ai-chat.js' | relative_url }}?v=20261222-ai-bridge-1" defer></script>
