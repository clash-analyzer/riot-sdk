# Contributing

- Open pull requests against **`develop`** (the default branch).
- `main` holds releases only: it accepts pull requests from `develop` alone, opened by maintainers.
- `main` and `develop` accept no direct pushes, force-pushes or deletions.
- Add a changeset (`pnpm changeset`) when a pull request changes a package.
- Run `pnpm typecheck` before opening a pull request.
- Never include API keys in code or issues.
