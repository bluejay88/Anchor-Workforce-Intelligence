# Operations desk

Run node build.mjs on Node 22 or newer. Publish dist only. Edit specialists.json through a reviewed change on GitHub. Each record contains the role, question and guidance. The build validates and escapes entries and generates both the guides and the local assistant menus. A merge to main publishes automatically. Revert the change to roll back.

The 20 roles share one optional browser LanguageModel session per request. There is no model download, remote inference or autonomous scheduling. If the browser lacks an available model, the result is a deterministic checklist. Never enter staff or customer records.

Use the private Netlify Forms dashboard to manage inquiries. Confirm the recipient via email, then submit a synthetic test and check delivery. Keep raw exports private. Enter only period totals into /tools/. SEO Vampire accepts headerless query,impressions,clicks lines with unformatted integers. Verify search intent before drafting content.

No dedicated application database is connected. The optional Postgres schema in ops/schema.sql stores only daily aggregates and draft metadata. Review roles, retention and costs before provisioning. Never put database credentials in the browser.
