# Releasing

Release Please manages package versions, `CHANGELOG.md`, tags, and GitHub Releases from Conventional Commits merged into `master`.

## Regular releases

1. Merge changes with Conventional Commit titles.
2. Review and merge the release pull request maintained by Release Please.
3. The release workflow creates the `vX.Y.Z` GitHub Release and publishes that tag to npm.

The publish job runs `pnpm check` before sending the package to npm.
Publishing uses npm trusted publishing through GitHub Actions OIDC and receives npm provenance automatically.
