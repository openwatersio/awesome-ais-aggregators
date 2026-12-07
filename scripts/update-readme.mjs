import { readFileSync, writeFileSync } from "node:fs";

const entries = JSON.parse(
  readFileSync(new URL("../aggregators.json", import.meta.url), "utf8"),
);

const headings = [
  "Network",
  "Feed method & signup",
  "Free access",
  "Research access",
  "Contributor API or feed",
  "Commercial use",
  "Your data rights",
  "Redistribute network data",
  "Other benefits",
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
  return row([
    entry.name,
    [entry.protocols, entry.signup, link("Setup", entry.setupUrl)].join("<br>"),
    status(free),
    status(research),
    status(contributors),
    status(commercial),
    `Share elsewhere<br>${status(shareElsewhere)}<br>Reception license · ${license ? link(license.detail, license.sourceUrl) : "Unconfirmed"}`,
    status(redistribute),
    link(entry.benefit, entry.benefitSourceUrl),
  ]);
});

const readme = `# Awesome AIS Aggregators

Where to send data from your AIS receiver. Compare feed methods, signup steps, and what you get back for contributing.

[Report a correction](https://github.com/openwatersio/awesome-ais-aggregators/issues/new?template=ais-aggregator.yml) · [Directory JSON](aggregators.json) · [Versioned downloads](https://github.com/openwatersio/awesome-ais-aggregators/releases) · [Contributing](CONTRIBUTING.md)

${row(headings)}
${row(headings.map(() => "---"))}
${rows.join("\n")}

Free access describes what you can use without feeding or paying. Unconfirmed means we could not verify the answer in public documentation. Verification dates are in the JSON.

The [community AIS aggregators spreadsheet](https://docs.google.com/spreadsheets/d/1W9uuuS2tGHcNENm7Ze3M1UPl2u8tMZv2N_bID6x060Y/edit) helped seed the directory. Open Waters maintains this repo and welcomes corrections from receiver operators and providers.
`;

writeFileSync(new URL("../README.md", import.meta.url), readme);
