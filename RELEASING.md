# Releasing

Release Please manages package versions, `CHANGELOG.md`, tags, and GitHub Releases from Conventional Commits merged into `master`.

## Regular releases

1. Merge changes with Conventional Commit titles.
2. Review and merge the release pull request maintained by Release Please.
3. The release workflow creates the `vX.Y.Z` GitHub Release and publishes that tag to npm.

The publish job runs `pnpm check` before sending the package to npm.

## First release

npm trusted publishing can only be configured after the package exists in the registry. Bootstrap `0.1.0` once with a granular npm token:

1. Add the token as the `NPM_TOKEN` GitHub Actions repository secret.
2. Merge the initial Release Please pull request.
3. Confirm that `eslint-plugin-perd@0.1.0` was published.
4. Configure the package's npm trusted publisher with:
   - organization or user: `Perdolique`;
   - repository: `eslint-plugin-perd`;
   - workflow filename: `release.yml`;
   - allowed action: `npm publish`.
5. Delete the `NPM_TOKEN` GitHub secret.
6. Set npm publishing access to require two-factor authentication and disallow tokens.

Subsequent releases use GitHub Actions OIDC and receive npm provenance automatically.
