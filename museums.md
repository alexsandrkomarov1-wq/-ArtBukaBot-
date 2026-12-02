---
layout: default
title: Музеи и искусство · Ира Комарова
permalink: /museums/
description: Личный дневник музеев, выставок, коллекций и культурных открытий.
---
<style>
.museum-workspace{max-width:1080px;margin:0 auto;padding:clamp(16px,4vw,38px) 0}
.museum-hero,.museum-panel{padding:clamp(18px,3vw,28px);border:1px solid rgba(85,96,110,.16);border-radius:20px;background:rgba(255,252,255,.88);box-shadow:0 12px 34px rgba(45,38,58,.08)}
.museum-hero{margin-bottom:16px}.museum-hero h1{margin:.25rem 0 .65rem;font-size:clamp(2rem,6vw,3.4rem)}.museum-hero p{max-width:65ch;line-height:1.65;color:#5e6875}
.museum-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px}
.museum-panel h2{margin:.1rem 0 1rem;font-size:1.25rem}.museum-form{display:grid;gap:11px}.museum-form label{display:grid;gap:5px;font-size:.85rem;font-weight:700}.museum-form input,.museum-form textarea,.museum-search{width:100%;padding:11px;border:1px solid #cbd2db;border-radius:10px;background:#fff;color:#263344;font:inherit}.museum-form textarea{min-height:120px;resize:vertical}.museum-form button,.museum-entry button{min-height:42px;padding:9px 13px;border:0;border-radius:10px;background:#314b62;color:white;font:inherit;font-weight:750;cursor:pointer}.museum-search{margin-bottom:12px}.museum-list{display:grid;gap:10px}.museum-entry{padding:13px;border:1px solid #dce1e7;border-radius:13px;background:#fff}.museum-entry h3{margin:0 0 4px;font-size:1rem}.museum-entry p{margin:7px 0;color:#596574;line-height:1.5;white-space:pre-wrap}.museum-entry small{color:#697482}.museum-entry button{margin-top:8px;background:#eef1f4;color:#394b5b}.museum-empty{color:#697482;font-size:.9rem;line-height:1.5}
.museum-note{margin-top:14px;padding:12px 14px;border-left:3px solid #b58b55;background:#f8f3e9;color:#5d5141;font-size:.85rem;line-height:1.5}
@media(max-width:720px){.museum-grid{grid-template-columns:1fr}}
</style>
<section class="museum-workspace" data-museum-workspace>
  <a href="{{ '/' | relative_url }}">← На главную</a>
  <header class="museum-hero"><p class="ira-kicker">ЛИЧНЫЙ КУЛЬТУРНЫЙ ДНЕВНИК</p><h1>Музеи <em>и искусство.</em></h1><p>Сохраняй выставки, музеи, картины и впечатления от посещений. Записи остаются на этом устройстве и доступны без постоянного подключения к сети.</p></header>
  <div class="museum-grid">
    <section class="museum-panel">
      <h2>Новое посещение или открытие</h2>
      <form class="museum-form" data-museum-form>
        <label>Музей или выставка<input name="title" maxlength="160" required placeholder="Название музея или выставки"></label>
        <label>Город<input name="city" maxlength="100" placeholder="Город"></label>
        <label>Дата посещения<input name="date" type="date"></label>
        <label>Заметки и впечатления<textarea name="notes" maxlength="5000" placeholder="Что запомнилось? Какие работы захотелось сохранить?"></textarea></label>
        <button type="submit">Сохранить запись</button>
      </form>
      <p class="museum-note">Это локальный дневник. Облачная синхронизация и общий семейный доступ пока не подключены. Ничего не отправляется автоматически.</p>
    </section>
    <section class="museum-panel">
      <h2>Мои открытия</h2>
      <input class="museum-search" type="search" data-museum-search placeholder="Поиск по музею, городу или заметке" aria-label="Поиск записей">
      <div class="museum-list" data-museum-list aria-live="polite"><p class="museum-empty">Пока нет записей. Добавь первое посещение.</p></div>
    </section>
  </div>
</section>
<script src="{{ '/assets/js/museum-notebook.js' | relative_url }}?v=20261202-museum-1" defer></script>
