# SignalDesk

A local-first cybersecurity sales development workspace designed for Colton Powers' technical portfolio and SDR job search.

SignalDesk has two independent workspaces. **Recruiter demo** contains a fictional cybersecurity campaign and six invented target accounts, demonstrating account research, qualification, technical-to-business translation, outreach and objection handling. **My career pipeline** starts empty and lets Colton track employers, target roles, contacts, applications, follow-ups, interview stages, and research without sending any data to a backend.

## Features
- Independent light indigo visual identity with horizontal navigation, unified KPI strip, stage chart and follow-up queue
- Dashboard with derived pipeline statistics, next actions, and priority accounts
- Searchable, filterable target-company table; add, edit, remove, and score records
- Pipeline board with drag-and-drop stage changes and keyboard-accessible detail controls
- Activity log, follow-up dates, next steps, and role or account notes
- Outreach studio with editable email, LinkedIn, call, follow-up and discovery templates
- Cybersecurity sales lab: ICP, example outbound sequence, plain-English technical explanation and four interactive objection scenarios
- Separate browser-local workspace data; CSV export and JSON backup / restore
- Responsive design, no external dependencies or paid APIs

## Run
Open `index.html` in a modern browser. For consistent browser storage, serve the folder locally:
```sh
python -m http.server 8000
```
Then visit `http://localhost:8000`. The app also works as a static GitHub Pages project. No build process, database, credentials, configuration or API key required.

## Publish on GitHub Pages
Create a repository, commit the contents of this directory to the default branch, and configure Pages to deploy from that branch's root. GitHub exposes the demonstration to visitors; a visitor's career workspace remains in that browser profile and is not part of the repository. Do not commit exports containing private information or claim the demo metrics as real results.

## Technologies
HTML5, CSS3, vanilla JavaScript, browser localStorage, Blob downloads, and the Clipboard API with a text selection fallback. Client-rendered views use escaped text, validate external links to HTTP/HTTPS, and protect CSV fields against leading formula characters. No account lookup, real-time jobs, automated outreach, remote data storage or AI generation is included.

## Validation
`node test_logic.cjs` runs the functional JavaScript logic in a mocked DOM/storage environment. It covers dashboard, filters, editing stages, outreach text, objection feedback, creating targets and activities, drag/drop handlers, workspace separation, CSV/JSON export/restore, and input escaping. A separate optional browser automation test (`test_signaldesk.py`) can be run after installing Python Playwright and Chromium:
```sh
python -m pip install playwright
python -m playwright install chromium
python test_signaldesk.py
```
The logic tests passed during development. Full headless-browser verification was not completed in the available environment.

## Privacy and limitations
The demo product, organizations, contacts, and outcomes are fictional and meant for education. Target fit scores are manually entered judgments. The tool never sends emails, messages, applications, or calls. Data stays in localStorage for the current browser and origin; it is not encrypted or synced across devices. Clearing site data removes records. Export backups as needed. Shared browser users may see local career entries.
