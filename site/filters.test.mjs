import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { feedMethods, matchesFilters } from "./filters.mjs";

const protocolValues = (protocols) => feedMethods(protocols).map(({ value }) => value);
const entries = JSON.parse(readFileSync(new URL("../aggregators.json", import.meta.url)));
assert.deepEqual(protocolValues("UDP, MQTT, HTTP, WebSocket"), ["UDP", "MQTT", "HTTP", "WebSocket"]);
assert.deepEqual(protocolValues("Built-in sharing or UDP"), ["Built-in sharing", "UDP"]);
assert.deepEqual(protocolValues("HTTPS via AIS-catcher"), ["HTTPS"]);
assert.deepEqual(protocolValues("Unconfirmed"), ["Unconfirmed"]);

assert.deepEqual(feedMethods("HTTPS via AIS-catcher"), [{ label: "HTTPS via AIS-catcher", value: "HTTPS" }]);

const columns = [
  { key: "feed", values: (entry) => protocolValues(entry.protocols) },
  { key: "name", values: (entry) => [entry.name] },
  { key: "research", values: (entry) => [entry.access.research.status] },
];
const results = (filters) => entries.filter((entry) => matchesFilters(entry, columns, filters));
assert.deepEqual(results({ feed: ["MQTT"] }).map((entry) => entry.id), ["open-waters-ais"]);
assert.ok(results({ feed: ["HTTP"] }).some((entry) => entry.id === "airframes"));
assert.ok(!results({ feed: ["HTTP"] }).some((entry) => entry.id === "sdrmap"));
assert.ok(results({ feed: ["HTTP", "HTTPS"] }).some((entry) => entry.id === "sdrmap"));
assert.deepEqual(results({ feed: ["UDP"], name: "  OPEN waters ", research: ["yes"] }).map((entry) => entry.id), ["open-waters-ais"]);
assert.equal(results({ feed: ["MQTT"], research: ["unconfirmed"] }).length, 0);
assert.equal(results({ feed: [], name: " " }).length, entries.length);

for (const entry of entries.filter(({ access }) => access.free.status === "yes")) {
  assert.ok(
    ["yes", "conditional"].includes(entry.rawNmea.status),
    `${entry.name} needs at least conditional raw NMEA access for a Yes rating in Free Access`,
  );
}
