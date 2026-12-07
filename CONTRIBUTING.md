# Contributing

Open an [AIS aggregator correction](https://github.com/openwatersio/awesome-ais-aggregators/issues/new?template=ais-aggregator.yml) for a missing network, a broken link, or a change to setup or contributor access. Include a provider link when you have one.

List services that accept data from receivers operated by contributors. Use the same criteria for every service. Link to provider setup instructions or an authoritative public statement. Open a verification issue for a service whose current ability to accept receiver feeds cannot be confirmed.

For a listed service, use `yes`, `conditional`, `no`, or `unconfirmed` in each access field. Link evidence for confirmed answers and state any eligibility conditions or scope limits. Use `null` for a reception license that is unconfirmed. Keep the date of your documentation check in `checkedOn` in the JSON.

Edit `aggregators.json` and run `node scripts/update-readme.mjs` to regenerate the directory table. Keep each entry's ID stable. Use absolute HTTPS setup URLs and ISO dates (`YYYY-MM-DD`).

Put Open Waters AIS first in `aggregators.json`. Sort the remaining networks alphabetically by display name, ignoring case and punctuation. The generated Markdown table follows the same order.

## Releases

Publish the JSON from a reviewed commit on `main` as `aggregators.json` on a new GitHub release. Use a new tag for each published snapshot, even for a small correction.

```sh
gh release create v1.1.2 aggregators.json LICENSE --target main --title v1.1.2 --generate-notes
```

Consumers can pin `https://github.com/openwatersio/awesome-ais-aggregators/releases/download/<tag>/aggregators.json`.
