# World geography for natal and astronomical calculations

## Implemented local catalogue

The natal chart now offers a hierarchical country/territory → city selector backed by a bundled catalogue of 62 named cities. It includes multiple real cities in China, Russia, Italy, the United States and the Netherlands, plus major cities in other regions. Hong Kong is represented separately as a Special Administrative Region of China because it uses its own civil-time zone (Asia/Hong_Kong).

The catalogue stores a representative city-centre coordinate pair and an IANA timezone identifier per entry. Coordinates are geographic reference points for the named city, not street-level geocoding. Manual coordinate and timezone entry remains available for places not in the local catalogue. The default is Amsterdam only as an interface starting point; it must not override a selected city.

## Authoritative references and validation policy

- IANA Time Zone Database: https://www.iana.org/time-zones — historical and current civil-time rules, UTC offsets and daylight-saving transitions. Use the IANA identifier for every city and calculate the offset for the actual date, not from a fixed country offset.
- IANA database release history: https://www.iana.org/time-zones/releases — update the bundled/system timezone data when legal time rules change.
- Natural Earth populated places: https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-populated-places/ — open map dataset for checking named populated-place coverage and geographic placement.
- Natural Earth countries and administrative units: https://www.naturalearthdata.com/downloads/10m-cultural-vectors/ — country/territory boundaries and first-order administrative divisions. Its documentation distinguishes de facto boundaries and optional points of view; do not silently present contested boundaries as universally agreed.
- W3C Working with Time and Timezones: https://www.w3.org/TR/2026/DNOTE-timezone-20261120/ — recommends IANA timezone identifiers and explains why country-only offsets are insufficient for regions with multiple timezones.

The local catalogue is a curated starter gazetteer, not a complete worldwide geocoding database. Coordinates and city-to-territory assignments must be independently checked against authoritative gazetteer/map data before claiming exhaustive global coverage. Do not invent a city, coordinates, political status or timezone when no verified entry exists.

## Automated checks

scripts/test_world_geography.js verifies the named China/Russia/Italy/US/Netherlands examples, Hong Kong's separate civil-time zone, coordinate ranges, duplicate city/territory pairs, IANA timezone recognition by the runtime, and date-specific conversion from local wall time to UTC.

## Remaining scope

The current release implements country/territory and city selection in the natal-chart form. The weather city picker still uses the shared city list but has not yet been converted to the same two-level selector. A full worldwide gazetteer, interactive political-boundary map, region/province drill-down and automatic timezone lookup from arbitrary coordinates remain separate follow-up work; they must not be described as already implemented.
