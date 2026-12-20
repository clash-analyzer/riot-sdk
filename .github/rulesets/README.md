# Branch rules

JSON files to import under **Settings → Rules → Rulesets → New ruleset → Import a ruleset**.

- `main.json`: no deletion, direct pushes or force-pushes; changes only through pull requests with resolved
  conversations and a passing `source-is-develop` check. Admins can bypass only through pull requests (for releases).
- `develop.json`: no deletion or force-pushes; changes only through pull requests with resolved conversations.

The `source-is-develop` check comes from `.github/workflows/pr-target.yml` and fails for any pull request to `main` that
does not come from `develop`. Also set `develop` as the default branch under Settings → General.
