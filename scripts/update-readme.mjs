import { readFileSync, writeFileSync } from "node:fs";

const entries = JSON.parse(
  readFileSync(new URL("../aggregators.json", import.meta.url), "utf8"),
);

const cell = (value) => value.replaceAll("|", "\\|").replaceAll("\n", " ");
const rows = entries.map(({ name, protocols, signup, benefit, setupUrl, checkedOn, needsVerification }) => {
  const network = `[${cell(name)}](<${setupUrl}>)`;
  const status = needsVerification ? `${checkedOn} · Needs verification` : checkedOn;
  return `| ${[network, cell(protocols), cell(signup), cell(benefit), status].join(" | ")} |`;
});

const readme = `# Awesome AIS Aggregators

Where to send data from your AIS receiver. Compare feed methods, signup steps, and what you get back for contributing.

[Report a correction](https://github.com/openwatersio/awesome-ais-aggregators/issues/new?template=ais-aggregator.yml) · [Directory JSON](aggregators.json) · [Versioned downloads](https://github.com/openwatersio/awesome-ais-aggregators/releases) · [Contributing](CONTRIBUTING.md)

| Network and setup | Feed methods | How to join | Contributor benefits | Last checked |
| --- | --- | --- | --- | --- |
${rows.join("\n")}

The [community AIS aggregators spreadsheet](https://docs.google.com/spreadsheets/d/1W9uuuS2tGHcNENm7Ze3M1UPl2u8tMZv2N_bID6x060Y/edit) helped seed the directory. Open Waters maintains this repo and welcomes corrections from receiver operators and providers.
`;

writeFileSync(new URL("../README.md", import.meta.url), readme);
