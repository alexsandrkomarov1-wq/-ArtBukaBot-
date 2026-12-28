---
layout: default
title: Гороскоп
permalink: /horoscope/
---
<link rel="stylesheet" href="{{ '/assets/css/kc-personal-symbolic.css' | relative_url }}?v=20261229-1">
<section class="kc-personal-symbolic" data-horoscope-tool>
<p>ЛИЧНОЕ ПРОСТРАНСТВО · АСТРОЛОГИЧЕСКАЯ СИМВОЛИКА</p><h1>Гороскоп</h1>
<p>Выбери знак и дату, чтобы получить ежедневную символическую заметку о делах, общении и личном ритме.</p>
<div class="kc-symbolic-controls">
<label for="horoscope-sign">Знак зодиака</label>
<select id="horoscope-sign" data-horoscope-sign>
<option value="0">Овен · 21 марта — 19 апреля</option>
<option value="1">Телец · 20 апреля — 20 мая</option>
<option value="2">Близнецы · 21 мая — 20 июня</option>
<option value="3">Рак · 21 июня — 22 июля</option>
<option value="4">Лев · 23 июля — 22 августа</option>
<option value="5">Дева · 23 августа — 22 сентября</option>
<option value="6">Весы · 23 сентября — 22 октября</option>
<option value="7">Скорпион · 23 октября — 21 ноября</option>
<option value="8">Стрелец · 22 ноября — 21 декабря</option>
<option value="9">Козерог · 22 декабря — 19 января</option>
<option value="10">Водолей · 20 января — 18 февраля</option>
<option value="11">Рыбы · 19 февраля — 20 марта</option>
</select>
<label for="horoscope-date">Дата</label><input id="horoscope-date" type="date" data-horoscope-date>
<button type="button" data-horoscope-show>Показать гороскоп</button></div>
<div class="kc-symbolic-result" data-horoscope-result aria-live="polite"></div>
<p class="kc-symbolic-note">Локальная развлекательная заметка по знаку и календарной дате. Это не расчёт эфемерид или планетарных транзитов и не достоверное предсказание будущего.</p></section>
<script src="{{ '/assets/js/kc-horoscope.js' | relative_url }}?v=20261229-1" defer></script>