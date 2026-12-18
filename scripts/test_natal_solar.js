"use strict";
const assert = require("node:assert/strict");
const engine = require("../assets/js/kc-natal-engine.js");
const chart = engine.calculate({
  date: "1972-02-17",
  time: "12:00",
  place: "Санкт-Петербург, Россия",
  latitude: 59.9311,
  longitude: 30.3609,
  timeZone: "Europe/Moscow"
});
const sun = chart.planets.find(body => body.name === "Солнце");
assert.equal(sun.sign, "Водолей", "1972-02-17 must place the tropical Sun in Aquarius");
assert.ok(sun.longitude > 300 && sun.longitude < 340, "Solar longitude must be within Aquarius");
process.stdout.write("Natal solar regression passed: 1972-02-17 Санкт-Петербург → Солнце в Водолее.\n");
