# Releasing

## Flow

1. Feature pull requests go to `develop` and include a changeset (`pnpm changeset`).
2. On every push to `develop`, the **Version packages** workflow opens or updates a "Version packages" pull request
   against `develop` that bumps versions and writes changelogs. Merge it when you want to cut a release.
3. Open a pull request from `develop` to `main` (the only source `main` accepts).
4. On push to `main`, the **Release** workflow publishes to npm every package that is not `private` and whose version
   is not on npm yet, with provenance, through npm trusted publishing.

## Not published yet

All packages are marked `"private": true` until they are ready, so nothing is published even if a release runs.
To publish a package for the first time:

1. Remove `"private": true` from its `package.json` (keep `publishConfig.access: public`).
2. npm trusted publishing can only be configured on a package that already exists, so do the **first publish by hand**
   from a clean checkout of `main`: `npm login`, then `pnpm --filter <package> publish --access public`.
3. On npmjs.com → the package → Settings → Trusted publishing, add GitHub Actions with
   organization `clash-analyzer`, repository `riot-sdk`, workflow `release.yml`, environment `npm`.
4. In the same settings, set publishing access to require 2FA and disallow tokens.
5. From then on, releases go through the workflow only.

## One-time repository setup

- Settings → Environments → New environment `npm`, restricted to the `main` branch.
