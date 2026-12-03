# RPA Bot Monitor and Stakeholder Reporter

A small full-stack web app for tracking RPA bots (Automation Anywhere, Power Automate, Python scripts) and turning raw run data into a **plain-language status update** that business stakeholders can read in 30 seconds.

**Tech:** Node.js (ES6+ modules), REST API, vanilla JavaScript frontend, Git, GitHub Actions (CI/CD), Docker, Azure App Service, Agile/Scrum.

## Features
- Register bots with owner, process and manual minutes saved per run
- Log runs (success or failed with an error message)
- Dashboard: runs, success rate, records processed, hours saved
- One-click stakeholder update (copy and paste into email or Teams)
- Bots under a 90% success rate are flagged under "Action needed"
- Input validation, error handling, and automated tests (Node's built-in test runner)

## Run locally in VS Code
Requirements: **Node.js 18 or newer** (nodejs.org). There are no packages to install.

```bash
npm start        # http://localhost:3000
npm run dev      # auto-restart on file changes
npm test         # run the automated tests
```

## API
| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/health` | Health check |
| GET | `/api/bots` | List bots with runs |
| POST | `/api/bots` | Add a bot `{name, owner, process, manualMinutesPerRun}` |
| POST | `/api/bots/:id/runs` | Log a run `{status, recordsProcessed, durationSec, error?}` |
| GET | `/api/report?days=7` | Report as JSON |
| GET | `/api/report?days=7&format=text` | Report as plain text for stakeholders |

## Project structure
```
src/        server, storage layer, validation, report generator
public/     dashboard (HTML, CSS, JS)
test/       automated tests
docs/       SPRINT_PLAN.md (Scrum), DEPLOYMENT.md (Azure + CI/CD)
.github/    GitHub Actions pipeline
Dockerfile  container build
```

## CI/CD
`.github/workflows/ci-cd.yml` runs on every push and pull request: **test** (Node 18/20/22) then **Docker build**. Pushes to `main` then **deploy to Azure App Service**. Setup steps: `docs/DEPLOYMENT.md`.

## Agile / Scrum
Planned in three 1-week sprints with user stories, a Definition of Done, stand-up, review and retrospective templates: `docs/SPRINT_PLAN.md`.

## Future improvements
- Move storage to MySQL or PostgreSQL (change only `src/store.js`)
- Email the weekly update automatically
- Authentication and per-team views
