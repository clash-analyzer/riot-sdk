# Regole dei branch

JSON da importare in **Settings → Rules → Rulesets → New ruleset → Import a ruleset**.

- `main.json`: niente cancellazione, push diretti o force-push; solo via PR, con thread risolti e check `solo-da-develop`
  verde. I ruoli admin possono fare bypass solo tramite PR (per le release).
- `develop.json`: niente cancellazione né force-push; solo via PR con thread risolti.

Il check `solo-da-develop` viene da `.github/workflows/pr-target.yml` e fallisce per ogni PR verso `main` che non parte da `develop`.
Impostare anche `develop` come branch di default in Settings → General.
