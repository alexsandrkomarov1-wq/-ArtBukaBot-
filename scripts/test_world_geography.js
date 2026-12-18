"use strict";
const assert = require("node:assert/strict");
const engine = require("../assets/js/kc-natal-engine.js");
const cities = engine.cities;
assert.ok(cities.length >= 60, "World city catalogue unexpectedly small");
const find = (name, country) => cities.find(c => c.name === name && c.country === country);
const required = [
  ["Пекин","Китай",39.9042,116.4074,"Asia/Shanghai"],
  ["Шанхай","Китай",31.2304,121.4737,"Asia/Shanghai"],
  ["Москва","Россия",55.7558,37.6173,"Europe/Moscow"],
  ["Владивосток","Россия",43.1155,131.8855,"Asia/Vladivostok"],
  ["Рим","Италия",41.9028,12.4964,"Europe/Rome"],
  ["Милан","Италия",45.4642,9.19,"Europe/Rome"],
  ["Нью-Йорк","США",40.7128,-74.006,"America/New_York"],
  ["Лос-Анджелес","США",34.0522,-118.2437,"America/Los_Angeles"],
  ["Амстердам","Нидерланды",52.3676,4.9041,"Europe/Amsterdam"],
  ["Роттердам","Нидерланды",51.9244,4.4777,"Europe/Amsterdam"],
  ["Гонконг","Китай · САР Гонконг",22.3193,114.1694,"Asia/Hong_Kong"]
];
for (const [name,country,latitude,longitude,timeZone] of required) {
  const city = find(name,country);
  assert.ok(city, "Missing city: " + name + ", " + country);
  assert.equal(city.latitude,latitude,"Latitude mismatch: " + name);
  assert.equal(city.longitude,longitude,"Longitude mismatch: " + name);
  assert.equal(city.timeZone,timeZone,"Timezone mismatch: " + name);
}
const keys = new Set();
for (const city of cities) {
  assert.ok(city.name && city.country,"City name and territory are required");
  assert.ok(Number.isFinite(city.latitude) && city.latitude >= -90 && city.latitude <= 90);
  assert.ok(Number.isFinite(city.longitude) && city.longitude >= -180 && city.longitude <= 180);
  new Intl.DateTimeFormat("en",{timeZone:city.timeZone});
  const key = city.name + "|" + city.country;
  assert.ok(!keys.has(key),"Duplicate city-country entry: " + key);
  keys.add(key);
}
assert.equal(engine.wallTimeToUtc("2026-12-18","12:00","Asia/Shanghai").toISOString(),"2026-12-18T04:00:00.000Z");
assert.equal(engine.wallTimeToUtc("2026-12-18","12:00","Europe/Amsterdam").toISOString(),"2026-12-18T11:00:00.000Z");
console.log("Verified " + cities.length + " city/territory entries, coordinates, unique keys, IANA timezones and local-to-UTC conversion.");
