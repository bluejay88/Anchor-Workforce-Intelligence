# Production operations

Run npm ci, npm test and npm run build with Node 22.13+ or 24. Netlify publishes dist and deploys the functions on main. Revert the release commit in GitHub to stop this release.

The private /dashboard/ requires the separate random key. Only its SHA-256 digest is in desk.mjs. Rotate by generating 32 random bytes, saving the hexadecimal key privately and committing its replacement digest. Never put the key in URLs or Git. Contact attempts are browser events only. Verify leads in Netlify Forms.

The scheduled editor checks every 15 minutes UTC. The first successful call each UTC day stores 20 decisions and yesterday's anonymous analytics in a SQLite snapshot in the anchor-desk Netlify Blobs store. A briefing or authenticated report request can initialize a missing issue. Each role's UCB1 policy uses cumulative impressions and helpful votes to explore two interventions. There are no automated employment decisions, external AI charges or model API calls. Five roles rotate into /briefing/ each day. Edit specialists.json and ops/examples.json together, preserving role order and using fictional scenarios. Scheduled cleanup targets day 31. Monitor quota and function errors. No database credentials are shipped to clients.

The local browser assistant in /tools/ is separate and still requires a compatible browser for generative inference. SEO Vampire accepts headerless query,impressions,clicks rows. No external search console is connected.
