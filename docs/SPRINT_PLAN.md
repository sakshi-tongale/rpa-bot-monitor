# Agile / Scrum plan

This project is built the way a Scrum team would. Work in 1-week sprints, keep this file updated, and create a GitHub Project board (To Do / In Progress / Done) with one card per story below. Commit messages and pull requests should reference the story ID (for example `US-3`).

## Roles (even when working solo, name them)
- **Product Owner:** the stakeholder who wants clear automation status updates
- **Scrum Master / Developer:** you

## Definition of Done
- Code works and has automated tests
- Pipeline (CI) is green
- Documented in the README or `docs/`
- Demoed at the end of the sprint

## Product backlog
| ID | User story | Priority |
|----|-----------|----------|
| US-1 | As an RPA developer, I want to register a bot so that I can track it | High |
| US-2 | As an RPA developer, I want to log each run (success or failure) so that history is recorded | High |
| US-3 | As a stakeholder, I want a plain-language weekly update so that I understand bot health without technical detail | High |
| US-4 | As a developer, I want input validation and clear errors so that bad data never gets stored | Medium |
| US-5 | As a team, we want tests run automatically on every push so that we catch bugs early | High |
| US-6 | As a team, we want the app deployed automatically after tests pass so that releases are quick and safe | Medium |
| US-7 | As a developer, I want a dashboard UI so that non-technical users can use the tool | Medium |
| US-8 | As a developer, I want to move storage to a real database so that data survives redeploys | Low (future) |

## Sprint 1 - Core tracking (Week 1)
**Goal:** a working API to register bots and log runs.
- US-1, US-2, US-4
- **Demo:** add a bot and log runs using curl or Postman.

## Sprint 2 - Reporting and communication (Week 2)
**Goal:** stakeholders can read a clear update.
- US-3, US-7
- **Demo:** generate the update from the dashboard and paste it into an email.

## Sprint 3 - Automation and release (Week 3)
**Goal:** every push is tested, and every merge to `main` is deployed.
- US-5, US-6
- **Demo:** push a commit, show the green pipeline, open the live Azure URL.

## Daily stand-up template (post in the project's notes or a Discussions thread)
- Yesterday I...
- Today I will...
- Blockers...

## Sprint review and retrospective template
**Review:** what was completed, what was demoed, feedback received.
**Retrospective:**
- What went well?
- What should we improve?
- One action for next sprint.

### Example retrospective (replace with your real one)
- Went well: writing tests alongside features caught a validation bug early.
- Improve: deployment setup took longer than planned, so start it earlier.
- Action: set up the pipeline in Sprint 1 next time.
