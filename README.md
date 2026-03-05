# BCOne - Remote Patient Monitoring Platform

Built on Zoho Catalyst by Brilliant Care.

## Architecture
- **Frontend:** Slate / Next.js (`BCOne-nextjs/`)
- **Backend API:** AppSail / Express.js (project root `src/`)
- **Background Tasks:** Catalyst Functions (`functions/`)
- **Database:** Catalyst Data Store
- **File Storage:** Catalyst Stratus

## Team
- **Peny** — Frontend (Slate) + AI Integrations
- **Kulo** — Backend (AppSail/Functions) + Data Store

## Getting Started
1. `git clone git@github.com:nijandhann/bcone.git`
2. `cd bcone && git checkout develop`
3. `npm install` (AppSail dependencies)
4. `cd BCOne-nextjs && npm install` (Slate dependencies)
5. See `CLAUDE.md` for project structure
6. See `CODING_RULES.md` for coding standards

## Branches
- `main` — Production
- `develop` — Integration
- `feature/peny-*` — Peny's features
- `feature/kulo-*` — Kulo's features
