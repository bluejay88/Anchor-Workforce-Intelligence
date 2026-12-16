# Anchor Workforce Intelligence

Production branch `main` targets https://anchor-workforce-intelligence.netlify.app/.

Run `pwsh -NoProfile -File scripts/check-production.ps1` after deployment. A nonzero exit indicates a failed smoke check. The homepage checks assume server-rendered metadata and a form.

Before release, review the source for secrets and customer data. Configure Netlify to publish only the built public files. Check that the published production commit matches main, exercise navigation at desktop and phone widths, and verify a synthetic lead in both Netlify Forms and the notification inbox. Keep submissions and private agent settings out of this public repository.
