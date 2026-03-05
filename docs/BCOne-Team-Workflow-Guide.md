# BCOne Team Development Workflow Guide

## Team Setup Overview

| | Peny (penydev) | Kulo (kulodev) |
|---|---|---|
| **SSH** | `ssh -L 3000:localhost:3000 -L 9005:localhost:9005 penydev@BCs-Mac-mini` | `ssh -L 3000:localhost:3000 -L 9005:localhost:9005 kulodev@BCs-Mac-mini` |
| **Home Dir** | `.../Developers/Peniel` | `.../Developers/Kulo` |
| **Ownership** | Slate (Frontend), AI Integrations | Functions, AppSail (Backend), Data Store |
| **Tools** | Claude Code, Node.js, Catalyst CLI, Git | Claude Code, Node.js, Catalyst CLI, Git |

---

## Task Ownership

### Peny's Domain (Frontend + AI)

| Area | What It Covers |
|---|---|
| **Slate (Next.js)** | All pages, components, layouts, styles, client-side routing |
| **AI Integrations** | OpenAI, Claude API, Ollama routing logic (can live in AppSail or Functions depending on use case) |
| **UI/UX** | Patient dashboard, NCC dashboard, provider portal, login screens |
| **Client-side logic** | Form validation, state management, API calls to backend |

### Kulo's Domain (Backend + Database)

| Area | What It Covers |
|---|---|
| **AppSail (Express.js)** | All REST API routes, middleware, controllers, services |
| **Functions** | Cron jobs, event handlers, Twilio webhooks, background processing |
| **Data Store** | Table design, schema, ZCQL queries, migrations, bulk operations |
| **Stratus** | File upload/download endpoints, bucket management |
| **Authentication** | Catalyst auth setup, role-based access, session management |

### Shared Territory (Communicate Before Editing)

| Shared Item | Why |
|---|---|
| `CLAUDE.md` | Both Claude Code sessions read this |
| `catalyst.json` | Project-level config |
| API contracts (request/response shapes) | Peny calls what Kulo builds |
| Environment variables | Both may need new ones |

---

## Git Workflow

### Repository Structure

One repo, one project, clear folder separation:

```
BCOne/
├── slate/          ← Peny's territory
├── appsail/        ← Kulo's territory
├── functions/      ← Kulo's territory (Peny for AI-specific functions)
├── catalyst.json
├── CLAUDE.md       ← Shared (discuss before editing)
├── CODING_RULES.md ← Shared (discuss before editing)
└── README.md
```

### Branching Strategy

```
main (production-ready, deploy from here)
  │
  └── develop (integration branch)
        │
        ├── feature/peny-patient-dashboard     ← Peny's frontend work
        ├── feature/peny-ai-chat-integration   ← Peny's AI work
        ├── feature/kulo-patient-api           ← Kulo's backend work
        ├── feature/kulo-readings-schema       ← Kulo's data store work
        └── hotfix/fix-login-bug               ← Emergency fixes
```

### Branch Naming Convention

```
feature/peny-[short-description]    ← Peny's features
feature/kulo-[short-description]    ← Kulo's features
fix/peny-[short-description]        ← Peny's bug fixes
fix/kulo-[short-description]        ← Kulo's bug fixes
hotfix/[short-description]          ← Production emergencies
```

### Daily Workflow

**Morning (Both Developers):**
```bash
cd ~/BCOne
git checkout develop
git pull origin develop
git checkout feature/your-branch
git merge develop
# Resolve any conflicts, then continue working
```

**While Working:**
```bash
# Commit small, commit often
git add .
git commit -m "feat(slate): add PatientListPage with search and filter"
git push origin feature/your-branch
```

**When Feature is Complete:**
```bash
# Update your branch with latest develop
git checkout develop
git pull origin develop
git checkout feature/your-branch
git merge develop
# Fix conflicts if any, test everything
git push origin feature/your-branch

# Go to GitHub → Create Pull Request → develop ← your-branch
# Assign the other developer as reviewer
```

### Commit Message Format

```
type(scope): short description

Types:
  feat     → New feature
  fix      → Bug fix
  refactor → Code restructure (no new feature, no bug fix)
  style    → Formatting, missing semicolons (no logic change)
  docs     → Documentation only
  test     → Adding tests
  chore    → Dependencies, configs, build scripts

Scopes:
  slate      → Frontend (Peny)
  appsail    → Backend API (Kulo)
  functions  → Serverless functions (Kulo / Peny for AI)
  datastore  → Database schema or queries (Kulo)
  ai         → AI integration (Peny)
  auth       → Authentication (Kulo)
  config     → Project config (either)

Examples:
  feat(slate): add BP chart component with weekly view
  feat(appsail): add GET /api/patients/:id endpoint
  fix(functions): correct timezone offset in cron job
  refactor(appsail): extract ZCQL queries to PatientModel
  docs(config): update environment variables in CLAUDE.md
```

---

## Deployment Strategy

### The Rule: One Deployer, One Branch

**Peny is the designated deployer** (as team lead).

### Deployment Flow

```
Peny works on frontend  ──→  PR to develop  ──→  Kulo reviews
Kulo works on backend   ──→  PR to develop  ──→  Peny reviews
                                    │
                              Both PRs merged
                                    │
                         Peny pulls develop
                                    │
                         Peny runs: catalyst deploy
                                    │
                         Test in Development env
                                    │
                         Promote to Production (from Catalyst Console)
```

### Deploy Commands (Peny Only)

```bash
git checkout develop
git pull origin develop

# Deploy everything
catalyst deploy

# Deploy only what changed
catalyst deploy --only client      # Frontend changes
catalyst deploy --only functions   # Function changes
catalyst deploy --only appsail     # Backend changes
```

### When Kulo Needs to Test Backend Before PR

Kulo can use `catalyst serve` to test locally:
```bash
cd ~/BCOne
catalyst serve
# This runs the backend locally without deploying to the cloud
```

---

## API Contract Workflow

Since Peny builds the frontend and Kulo builds the backend, you need to agree on API shapes BEFORE building.

### Step 1: Kulo Defines the API Contract

Create a file: `docs/api-contracts.md`

```markdown
## GET /api/patients
Response:
{
  "status": "success",
  "data": {
    "patients": [
      {
        "patient_id": "string",
        "first_name": "string",
        "last_name": "string",
        "dob": "YYYY-MM-DD",
        "phone": "string",
        "provider_id": "string",
        "status": "active|inactive|critical"
      }
    ],
    "total": 150,
    "page": 1,
    "limit": 20
  }
}
```

### Step 2: Both Agree on the Shape

Discuss and finalize before either starts coding.

### Step 3: Build Independently

- Kulo builds the endpoint that returns this exact shape
- Peny builds the frontend that consumes this exact shape
- Both can work in parallel without waiting for each other

---

## Claude Code Team Rules

### Before Starting Claude Code

```bash
cd ~/BCOne
git pull origin develop
git checkout feature/your-branch
git merge develop
claude
```

### Tell Claude Code Your Role

**Peny says:**
> "I'm Peny. I work on the Slate frontend and AI integrations.
> My files are in slate/ and functions/ (AI-related only).
> Do not modify files in appsail/src/routes/, appsail/src/controllers/,
> or appsail/src/models/. Those belong to Kulo."

**Kulo says:**
> "I'm Kulo. I work on the AppSail backend, Functions, and Data Store.
> My files are in appsail/ and functions/.
> Do not modify files in slate/. Those belong to Peny."

### After Claude Code Session

```bash
# ALWAYS review before committing
git diff
git status

# Stage selectively if needed
git add -p

# Commit with proper message
git commit -m "feat(scope): description"
git push origin feature/your-branch
```

---

## Quick Reference

### Peny's Daily Commands
```bash
ssh -L 3000:localhost:3000 -L 9005:localhost:9005 penydev@BCs-Mac-mini
cd ~/BCOne
git checkout develop && git pull origin develop
git checkout -b feature/peny-new-feature  # or checkout existing branch
claude
# work...
git add . && git commit -m "feat(slate): description" && git push
```

### Kulo's Daily Commands
```bash
ssh -L 3000:localhost:3000 -L 9005:localhost:9005 kulodev@BCs-Mac-mini
cd ~/BCOne
git checkout develop && git pull origin develop
git checkout -b feature/kulo-new-feature  # or checkout existing branch
claude
# work...
git add . && git commit -m "feat(appsail): description" && git push
```

### Emergency Hotfix
```bash
git checkout main
git pull origin main
git checkout -b hotfix/critical-fix
# fix the issue
git add . && git commit -m "fix: description"
git push origin hotfix/critical-fix
# Create PR directly to main, both review, merge, deploy immediately
# Then merge main back into develop
```
