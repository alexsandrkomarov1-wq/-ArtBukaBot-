---
layout: default
title: Гороскоп
permalink: /horoscope/
---
<link rel="stylesheet" href="{{ '/assets/css/kc-personal-symbolic.css' | relative_url }}?v=20261218-1">
<section class="kc-personal-symbolic" data-horoscope-tool>
<p>ЛИЧНОЕ ПРОСТРАНСТВО · АСТРОЛОГИЧЕСКАЯ СИМВОЛИКА</p><h1>Гороскоп</h1>
<p>Выбери знак и дату, чтобы получить ежедневную символическую заметку о делах, общении и личном ритме.</p>
<div class="kc-symbolic-controls"><label for="horoscope-sign">Знак зодиака</label><select id="horoscope-sign" data-horoscope-sign></select><label for="horoscope-date">Дата</label><input id="horoscope-date" type="date" data-horoscope-date><button type="button" data-horoscope-show>Показать гороскоп</button></div>
<div class="kc-symbolic-result" data-horoscope-result aria-live="polite"></div>
<p class="kc-symbolic-note">Локальная развлекательная заметка по знаку и календарной дате. Это не расчёт эфемерид или планетарных транзитов и не достоверное предсказание будущего.</p></section>
<script src="{{ '/assets/js/kc-horoscope.js' | relative_url }}?v=20261218-1" defer></script>