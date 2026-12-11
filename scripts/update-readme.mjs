import { readFileSync, writeFileSync } from "node:fs";
import { stationBenefitTypes } from "../site/filters.mjs";

const entries = JSON.parse(
  readFileSync(new URL("../aggregators.json", import.meta.url), "utf8"),
);

const former = JSON.parse(
  readFileSync(new URL("../former-aggregators.json", import.meta.url), "utf8"),
);

const headings = [
  "Network",
  "Ownership",
  "Feed method & signup",
  "Free Access",
  "Research access",
  "Contributor API or feed",
  "Raw NMEA stream",
  "Track history",
  "Commercial use",
  "Your data rights",
  "Redistribute network data",
];
const statusLabels = {
  yes: "Yes",
  conditional: "Conditional",
  no: "No",
  unconfirmed: "Unconfirmed",
};
const cell = (value) => value.replaceAll("|", "\\|").replaceAll("\n", " ");
const link = (label, url) => url ? `[${label}](<${url}>)` : label;
const row = (cells) => `| ${cells.map(cell).join(" | ")} |`;
const status = ({ status, detail, sourceUrl }) =>
  [link(statusLabels[status], sourceUrl), detail].filter(Boolean).join("<br>");
const rows = entries.map((entry) => {
  const { free, research, contributors, commercial, shareElsewhere, redistribute } = entry.access;
  const license = entry.receptionLicense;
  const noted = (value) => value ? link(value.detail, value.sourceUrl) : "Unconfirmed";
  return row([
    entry.name,
    noted(entry.ownership),
    [entry.protocols, entry.signup, link("Setup", entry.setupUrl)].join("<br>"),
    status(free),
    status(research),
    status(contributors),
    status(entry.rawNmea),
    noted(entry.trackHistory),
    status(commercial),
    `Share elsewhere<br>${status(shareElsewhere)}<br>Reception license · ${license ? link(license.detail, license.sourceUrl) : "Unconfirmed"}`,
    status(redistribute),
  ]);
});

const readme = `# Awesome AIS Aggregators

Where to send data from your AIS receiver. Compare feed methods, signup steps, and what you get back for contributing.

[Browse the directory](https://openwatersio.github.io/awesome-ais-aggregators/) · [Station operator benefits](#station-operator-benefits) · [Report a correction](https://github.com/openwatersio/awesome-ais-aggregators/issues/new?template=ais-aggregator.yml) · [Directory JSON](aggregators.json) · [Versioned downloads](https://github.com/openwatersio/awesome-ais-aggregators/releases) · [Contributing](CONTRIBUTING.md)

${row(headings)}
${row(headings.map(() => "---"))}
${rows.join("\n")}

Free Access describes what you can use without feeding or paying. A Yes rating also requires Raw NMEA access that is at least conditional. Raw NMEA stream means network data sent back to contributors, not your own feed forwarded. Track history is how far back you can see a vessel's past positions. Unconfirmed means we could not verify the answer in public documentation. Verification dates are in the JSON.

## Station operator benefits

These offers depend on the provider’s eligibility rules. Feed forwarding sends your own receptions to a destination you choose. The contributor feed in the table above gives you access to the network’s data.

${row(["Network", "Benefits"])}
${row(["---", "---"])}
${entries.map(({ name, stationBenefits }) => row([
  name,
  stationBenefits.length ? `<ul>${stationBenefits.map(({ type, detail, sourceUrl }) => {
    const { emoji, label } = stationBenefitTypes[type];
    return `<li>${emoji} ${link(label, sourceUrl)} · ${detail}</li>`;
  }).join("")}</ul>` : "Unconfirmed",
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
