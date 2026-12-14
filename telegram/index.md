---
layout: default
title: Связь с Telegram
permalink: /telegram/
description: Семейные публикации Иры и отдельная точка подключения Telegram к KOMAROVA_CORE.
---
<section class="kc-telegram-page" aria-labelledby="kc-telegram-title">
  <p class="kc-eyebrow">СЕМЕЙНАЯ СВЯЗЬ</p>
  <h1 id="kc-telegram-title">Связь с Telegram</h1>
  <p>Telegram работает отдельно от сайта. Если бот выключен или Telegram недоступен, семейный сайт продолжает открываться.</p>
  <div class="kc-telegram-links">
    <article><h2>История Иры</h2><p>Открытая публикация, которой поделились для семейного сайта.</p><a href="https://t.me/irina_wecanship/s/537" target="_blank" rel="noopener noreferrer">Открыть историю в Telegram</a></article>
    <article><h2>Семейный бот</h2><p>Открыть существующего бота отдельно. Сайт не запускает и не перенастраивает его.</p><a href="https://t.me/ArtBukaBot" target="_blank" rel="noopener noreferrer">@ArtBukaBot</a></article>
    <article><h2>Бот Артёма</h2><p>Существующий бот, его работа и настройки остаются нетронутыми.</p><a href="https://t.me/bulakovartyom_bot" target="_blank" rel="noopener noreferrer">@bulakovartyom_bot</a></article>
  </div>
  <section class="kc-telegram-status" aria-live="polite">
    <h2>Подключение сайта</h2>
    <p id="kc-telegram-state">Проверяем доступность отдельного шлюза…</p>
    <p class="kc-telegram-note">Проверка показывает только наличие серверной конфигурации. Она не запускает бота и не подтверждает получение новых сообщений.</p>
  </section>
</section>
<style>
.kc-telegram-page{max-width:920px;margin:clamp(2rem,7vw,5rem) auto;padding:clamp(1.2rem,4vw,2.5rem);color:#40364a}.kc-telegram-page h1{font:clamp(2.2rem,6vw,4rem)/1.08 Georgia,serif;margin:.3em 0}.kc-telegram-page h2{font:1.35rem Georgia,serif}.kc-eyebrow{letter-spacing:.16em;font-size:.75rem;color:#927a9d}.kc-telegram-page>p{line-height:1.7}.kc-telegram-links{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:1rem;margin:2rem 0}.kc-telegram-links article,.kc-telegram-status{padding:1.25rem;border:1px solid #e6dce9;border-radius:18px;background:rgba(255,255,255,.62)}.kc-telegram-links article p,.kc-telegram-note{line-height:1.6;color:#716879}.kc-telegram-links a{color:#76558c;font-weight:700}.kc-telegram-status{margin-top:1.5rem}
</style>
<script>
(async()=>{const node=document.getElementById("kc-telegram-state");if(!node)return;try{const base=document.documentElement.dataset.baseurl||"";const response=await fetch("https://artbukabot.alexsandr-komarov1.workers.dev/api/telegram/status",{headers:{Accept:"application/json"},cache:"no-store"});if(!response.ok)throw new Error("status "+response.status);const data=await response.json();node.textContent=data.configured?"Серверные параметры Telegram найдены. Исходящая отправка предусмотрена; входящий обмен и отдельный запуск бота ещё не подключены.":"Шлюз доступен, но серверные параметры Telegram пока не подтверждены."; }catch(error){node.textContent="Проверка шлюза сейчас недоступна. Сайт и ссылки Telegram работают независимо.";}})();
</script>
