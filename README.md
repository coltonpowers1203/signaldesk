# SignalDesk 2.3

A local-first cybersecurity sales development and career CRM by Colton Powers. SignalDesk connects technical communication, structured account research, outbound sales practice, and an actionable job-search pipeline.

## Recruiter demo
- Fictional account pipeline with six sample accounts, stakeholder maps, source-linked signals and competitor research.
- Explainable weighted fit scoring; BANT, CHAMP and MEDDIC qualification notes.
- Editable tasks and multi-touch sequences, outreach template studio, interactive call and objection practice, campaign metrics and weekly activity goals.

## Career workspace
- Forty researched cybersecurity and adjacent technical SDR/BDR opportunities (10 original + 30 additional), with official posting links and 37 potential public hiring/referral contacts. Listings are dated December 31, 2026; live status, role eligibility, contact currency and requisition ownership must be rechecked. Regional/hybrid, contract and experience caveats are recorded.
- Starter records merge once without overwriting existing records. Version 2.3 adds the 30 new opportunities to previously initialized career workspaces once, preserving records, drafts, contacts and demo data. Reset/restore does not automatically reinsert the batch. Add missing starter leads individually or in bulk.
- Opportunity details, contact evidence and confidence, location, compensation when published, status and dates, application notes, drag-and-drop pipeline, action center, interview preparation and materials references.
- Search, editable scores, activity log, custom tasks and sequence templates, career analytics, CSV import/export and full JSON backup/restore.
- Career outreach studio: 46 concise, human-first recommended approaches across email, LinkedIn messages and connection notes, calls, voicemail, follow-ups and hiring conversations; select an opportunity and recipient, browse forward/back, edit drafts, save favorites and revisit them. Per-opportunity drafts are locally persisted and included in JSON backups. Recommendations prioritize a clear reason for reaching out, relevant technical or customer-facing experience, and one low-pressure ask. They use public research context and editable templates; nothing is sent automatically.

## Run
Open index.html in a modern browser or use GitHub Pages. No build or backend required. To serve locally: `python -m http.server 8000`.

## Technology and privacy
HTML5, CSS3, vanilla JavaScript, localStorage, Blob downloads and Clipboard API. All edits and private career materials remain in the current browser's storage, not the public repository. Back up important records and do not commit private exports. The demo is fictional; the starter research is a time-stamped public snapshot, not a live feed. Contact ownership is unconfirmed. Outreach and interview content is manually editable, rules/templates only; no automatic sending, paid APIs, cloud sync, authentication or AI service.

## Validation
Run `node test_v2.cjs` and `node test_outreach.cjs` with the HTML in the same directory. Functional logic tested in a mocked DOM/storage environment, including all views, seed deduplication, task completion, interview prompts, CSV parsing, persistence, and workspace isolation. The outreach test covers 46 unique channel-specific options across all 40 starter opportunities, cycling, recipient-specific edits, favorites, reset, copying and backup restoration. Full browser automation was not available during local testing.
