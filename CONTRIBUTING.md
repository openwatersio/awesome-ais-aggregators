# Contributing

Open an [AIS aggregator correction](https://github.com/openwatersio/awesome-ais-aggregators/issues/new?template=ais-aggregator.yml) for a missing network, a broken link, or a change to setup or contributor access. Include a provider link when you have one.

List services that accept data from receivers operated by contributors. Use the same criteria for every service. Link to provider setup instructions or identify the community source in the entry if provider instructions are unavailable. Keep an entry marked `needsVerification` if operators may still look for the service and its signup details cannot be confirmed. Explain what is uncertain in the entry and update `checkedOn` when you recheck the documentation.

Edit `aggregators.json` and run `node scripts/update-readme.mjs` to regenerate the directory table. Keep each entry's ID stable. Use absolute HTTPS setup URLs and ISO dates (`YYYY-MM-DD`).

## Releases

Publish the JSON from a reviewed commit on `main` as `aggregators.json` on a new GitHub release. Use a new tag for each published snapshot, even for a small correction.

```sh
gh release create v1.0.1 aggregators.json LICENSE --target main --title v1.0.1 --generate-notes
```

Consumers can pin `https://github.com/openwatersio/awesome-ais-aggregators/releases/download/<tag>/aggregators.json`.
