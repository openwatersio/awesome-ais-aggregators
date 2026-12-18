# Contributing

Open an [AIS aggregator correction](https://github.com/openwatersio/awesome-ais-aggregators/issues/new?template=ais-aggregator.yml) for a missing network, a broken link, or a change to setup or contributor access. Include a provider link when you have one.

List services that accept data from receivers operated by contributors. Use the same criteria for every service. Link to provider setup instructions or an authoritative public statement. Open a verification issue for a service whose current ability to accept receiver feeds cannot be confirmed.

For a listed service, use `yes`, `conditional`, `no`, or `unconfirmed` in each access field. Link evidence for confirmed answers and state any eligibility conditions or scope limits. For `accountRequired`, rate whether a user account is needed to start feeding. Record application, station registration, or token steps separately from account requirements. Give each confirmed `receptionLicense` a short `label` for the grant covering individual receptions, with a sourced detail. Use `null` when the grant is unconfirmed. `rawNmea` takes the same statuses and covers network data a contributor can receive as NMEA, not their own feed forwarded back. `trackHistory` holds a status, a sourced detail, and a source URL, or `null` when there is no verified detail. Use `yes` when vessel tracks are generally available, `conditional` when access depends on an eligible contribution or a particular plan, and `no` when the documented service offers no tracks. Use `unconfirmed` if the source only verifies part of the offering. State the lookback or request limit in the detail when known. `ownership` holds a sourced `detail` and `sourceUrl`, or `null` when unconfirmed. Ownership names the operator and any parent company or acquisition. If a network has free access but its raw NMEA stream is rated `no` or `unconfirmed`, set its free access to `conditional` and describe the free offering in the details.

Move a network that was acquired, merged, or shut down to `former-aggregators.json` with its status (`acquired`, `closing`, or `closed`), date, successor, and a source. A network that was acquired but still accepts feeds stays in `aggregators.json` and records the acquisition under `ownership`. Keep the date of your documentation check in `checkedOn` in the JSON.

Record documented operator perks in `stationBenefits` using one entry per type with a `detail` and a provider `sourceUrl`. Use the types in `site/filters.mjs`. Include eligibility in the detail and use an empty array when no perks are confirmed. The older `benefit` and `benefitSourceUrl` fields remain available to JSON consumers.

Edit `aggregators.json` and run `node scripts/update-readme.mjs` to regenerate the directory table. Keep each entry's ID stable. Use absolute HTTPS setup URLs and ISO dates (`YYYY-MM-DD`).

Put Open Waters AIS first in `aggregators.json`. Sort the remaining networks alphabetically by display name, ignoring case and punctuation. The generated Markdown table follows the same order.

## Review

This repository does not use the Open Waters multi-reviewer code review (`openwaters:openwaters-review`). Before opening a pull request, run `node scripts/update-readme.mjs` and `node --test site/filters.test.mjs`, then ask a model to check each changed entry against the linked provider pages. Providers read their own entries and send corrections through an [AIS aggregator correction](https://github.com/openwatersio/awesome-ais-aggregators/issues/new?template=ais-aggregator.yml) issue.

## Directory website

GitHub Pages uses GitHub Actions to publish the site on pushes to `main`. The site reads both JSON files directly. To preview it locally, run `python3 -m http.server 8000` from the repository root and open [localhost:8000](http://localhost:8000). Run `node --test site/filters.test.mjs` to check the filters.

## Releases

Publish the JSON from a reviewed commit on `main` as `aggregators.json` on a new GitHub release. Use a new tag for each published snapshot, even for a small correction.

```sh
gh release create v1.1.2 aggregators.json former-aggregators.json LICENSE --target main --title v1.1.2 --generate-notes
```

Consumers can pin `https://github.com/openwatersio/awesome-ais-aggregators/releases/download/<tag>/aggregators.json`.
