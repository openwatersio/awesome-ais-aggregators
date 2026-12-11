import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { feedMethods, feedWithoutAccount, matchesFilters, stationBenefitTypes, stationBenefitValues } from "./filters.mjs";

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
  { key: "feedWithoutAccount", values: (entry) => [feedWithoutAccount(entry.accountRequired)?.status] },
  { key: "stationBenefits", values: stationBenefitValues },
  { key: "research", values: (entry) => [entry.access.research.status] },
  { key: "trackHistory", values: (entry) => [entry.trackHistory?.status ?? "unconfirmed"] },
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

assert.deepEqual(stationBenefitValues({}), []);
const forwarding = results({ stationBenefits: ["Forwards your feed"] }).map(({ id }) => id);
assert.ok(forwarding.includes("myshiptracking"));
assert.ok(forwarding.includes("marinetraffic"));
assert.ok(!forwarding.includes("open-waters-ais"));
assert.deepEqual(
  results({ stationBenefits: ["Forwards your feed", "Embeddable map"], name: "beacon" }).map(({ id }) => id),
  ["boat-beacon"],
);
assert.equal(results({ stationBenefits: [] }).length, entries.length);

for (const entry of entries) {
  assert.ok(Array.isArray(entry.stationBenefits), `${entry.name} needs a station benefits array`);
  const types = entry.stationBenefits.map(({ type }) => type);
  assert.equal(new Set(types).size, types.length, `${entry.name} repeats a station benefit type`);
  for (const { type, detail, sourceUrl } of entry.stationBenefits) {
    assert.ok(Object.hasOwn(stationBenefitTypes, type), `Unknown station benefit type: ${type}`);
    assert.ok(detail.trim());
    assert.equal(new URL(sourceUrl).protocol, "https:");
  }
}

assert.ok(results({ trackHistory: ["yes"] }).some(({ id }) => id === "open-waters-ais"));
assert.ok(results({ trackHistory: ["conditional"] }).some(({ id }) => id === "marinetraffic"));
assert.ok(results({ trackHistory: ["unconfirmed"] }).some(({ id }) => id === "airframes"));

for (const { name, trackHistory } of entries) {
  if (trackHistory === null) continue;
  assert.ok(
    ["yes", "conditional", "no", "unconfirmed"].includes(trackHistory.status),
    `${name} needs a track history answer`,
  );
  assert.ok(trackHistory.detail.trim());
  assert.equal(new URL(trackHistory.sourceUrl).protocol, "https:");
}

const openWaters = entries.find(({ id }) => id === "open-waters-ais");
const withoutAccount = results({ feedWithoutAccount: ["yes"] });
assert.ok(withoutAccount.includes(openWaters));
assert.ok(!withoutAccount.some(({ id }) => id === "marinetraffic" || id === "shippingexplorer"));
assert.ok(results({ feedWithoutAccount: ["no"] }).some(({ id }) => id === "marinetraffic"));
const conditionalAccount = { status: "conditional", detail: "Depends on the feed method." };
assert.deepEqual(feedWithoutAccount(conditionalAccount), conditionalAccount);
assert.deepEqual(feedWithoutAccount({ status: "unconfirmed" }), { status: "unconfirmed" });
assert.equal(feedWithoutAccount(undefined), undefined);
assert.deepEqual(feedWithoutAccount(openWaters.accountRequired), { ...openWaters.accountRequired, status: "yes" });
assert.equal(openWaters.receptionLicense.label, "CC0");
assert.doesNotMatch(openWaters.signup, /account/i);
for (const answer of [openWaters.access.commercial, openWaters.rawNmea, openWaters.access.contributors, openWaters.access.redistribute]) {
  assert.equal(answer.status, "yes");
  assert.ok(answer.detail.trim());
}
for (const entry of entries) {
  assert.ok(["yes", "conditional", "no", "unconfirmed"].includes(entry.accountRequired.status), entry.name);
  if (entry.receptionLicense) assert.ok(entry.receptionLicense.label.trim(), entry.name);
}
