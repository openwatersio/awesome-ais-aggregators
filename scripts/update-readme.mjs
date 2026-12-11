import { readFileSync, writeFileSync } from "node:fs";
import { feedWithoutAccount, stationBenefitTypes, statusLabels } from "../site/filters.mjs";

const entries = JSON.parse(
  readFileSync(new URL("../aggregators.json", import.meta.url), "utf8"),
);

const former = JSON.parse(
  readFileSync(new URL("../former-aggregators.json", import.meta.url), "utf8"),
);

const headings = [
  "Network",
  "Ownership",
  "Feed method",
  "Feed without an account",
  "Free Access",
  "Research access",
  "Contributor API or feed",
  "Raw NMEA stream",
  "Track history",
  "Commercial use",
  "Share your feed elsewhere",
  "Reception license",
  "Redistribute network data",
];
const cell = (value) => value.replaceAll("|", "\\|").replaceAll("\n", " ");
const link = (label, url) => url ? `[${label}](<${url}>)` : label;
const row = (cells) => `| ${cells.map(cell).join(" | ")} |`;
const answer = (label) => `**${label}**`;
const answerWithDetail = (label, { detail, sourceUrl } = {}) =>
  [answer(label), detail ? link(detail, sourceUrl) : sourceUrl && link("Source", sourceUrl)]
    .filter(Boolean).join("<br>");
const status = (value) => answerWithDetail(statusLabels[value?.status ?? "unconfirmed"], value);
const rows = entries.map((entry) => {
  const { free, research, contributors, commercial, shareElsewhere, redistribute } = entry.access;
  const noted = (value) => value ? link(value.detail, value.sourceUrl) : answer(statusLabels.unconfirmed);
  return row([
    entry.name,
    noted(entry.ownership),
    [entry.protocols, entry.signup, link("Setup", entry.setupUrl)].join("<br>"),
    status(feedWithoutAccount(entry.accountRequired)),
    status(free),
    status(research),
    status(contributors),
    status(entry.rawNmea),
    status(entry.trackHistory ?? undefined),
    status(commercial),
    status(shareElsewhere),
    answerWithDetail(entry.receptionLicense?.label ?? statusLabels.unconfirmed, entry.receptionLicense ?? undefined),
    status(redistribute),
  ]);
});

const readme = `# Awesome Marine AIS Aggregators

Compare marine networks that accept vessel-tracking data from your Automatic Identification System (AIS) receiver. See how to feed each network, what you get for contributing, and how you can use its data.

[Browse the directory](https://openwatersio.github.io/awesome-ais-aggregators/) · [Station operator benefits](#station-operator-benefits) · [Report a correction](https://github.com/openwatersio/awesome-ais-aggregators/issues/new?template=ais-aggregator.yml) · [Directory JSON](aggregators.json) · [Versioned downloads](https://github.com/openwatersio/awesome-ais-aggregators/releases) · [Contributing](CONTRIBUTING.md)

${row(headings)}
${row(headings.map(() => "---"))}
${rows.join("\n")}

Feed without an account means you can start sending AIS data without a login. Free Access describes what you can use without feeding or paying. A Yes rating also requires Raw NMEA access that is at least conditional. Raw NMEA stream means network data sent back to contributors, not your own feed forwarded. Track history shows whether past vessel positions are available. See the detail for any access conditions or limits. Unconfirmed means we could not verify the answer in public documentation. Verification dates are in the JSON.

## Station operator benefits

These offers depend on the provider’s eligibility rules. Feed forwarding sends your own receptions to a destination you choose. The contributor feed in the table above gives you access to the network’s data.

${row(["Network", "Benefits"])}
${row(["---", "---"])}
${entries.map(({ name, stationBenefits }) => row([
  name,
  stationBenefits.length ? `<ul>${stationBenefits.map(({ type, detail, sourceUrl }) => {
    const { emoji, label } = stationBenefitTypes[type];
    return `<li>${emoji} ${link(label, sourceUrl)} · ${detail}</li>`;
  }).join("")}</ul>` : answer(statusLabels.unconfirmed),
])).join("\n")}

## Acquired or closed

These networks were bought, merged into another service, or shut down. If you still feed one, check where your data goes now.

${row(["Network", "Status", "Date", "Now part of", "What happened"])}
${row(["---", "---", "---", "---", "---"])}
${former.map((f) => row([
  f.name,
  f.status[0].toUpperCase() + f.status.slice(1),
  f.date,
  f.successor ?? "None",
  link(f.detail, f.sourceUrl),
])).join("\n")}

The [community AIS aggregators spreadsheet](https://docs.google.com/spreadsheets/d/1W9uuuS2tGHcNENm7Ze3M1UPl2u8tMZv2N_bID6x060Y/edit) and the [OpenNauticalChart AIS aggregators list](https://wiki.opennauticalchart.org/index.php?title=AIS-Aggregators) helped seed the directory. Open Waters maintains this repo and welcomes corrections from receiver operators and providers.
`;

writeFileSync(new URL("../README.md", import.meta.url), readme);
