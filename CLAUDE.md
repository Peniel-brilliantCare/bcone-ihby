# CLAUDE.md - BCOne Project Instructions

## Project Overview

BCOne is a Remote Patient Monitoring (RPM) healthcare platform built on Zoho Catalyst.
It manages patient data, blood pressure readings, provider dashboards, AI-powered health
analysis, and automated outbound patient calls.

This project handles Protected Health Information (PHI). Follow all data privacy rules strictly.

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│  Slate (Next.js)                                        │
│  - Patient Dashboard, NCC Dashboard, Provider Portal    │
│  - Owned by: Peny                                       │
└──────────────────────┬──────────────────────────────────┘
                       │ API Calls
┌──────────────────────▼──────────────────────────────────┐
│  AppSail (Node.js / Express.js)                         │
│  - REST API, Authentication, RBAC, Business Logic       │
│  - Owned by: Kulo                                       │
└──────────┬─────────────────┬────────────────────────────┘
           │                 │
┌──────────▼───────┐  ┌──────▼─────────────────────────────┐
│  Data Store      │  │  Functions                          │
│  - Patient data  │  │  - Cron jobs (Kulo)                 │
│  - BP readings   │  │  - Twilio webhooks (Kulo)           │
│  - Provider info │  │  - AI analysis functions (Peny)     │
│  - Call logs     │  │  - Event handlers (Kulo)            │
│  Owned by: Kulo  │  │  Owned by: Kulo (except AI funcs)  │
└──────────────────┘  └────────────────────────────────────┘
           │
┌──────────▼───────┐
│  Stratus         │
│  - Documents     │
│  - Call records  │
│  - PDF reports   │
│  Owned by: Kulo  │
└──────────────────┘
```

## Tech Stack

- Runtime: Node.js 20+
- Backend Framework: Express.js (AppSail)
- Frontend Framework: Next.js via Slate
- Database: Catalyst Data Store (ZCQL)
- File Storage: Catalyst Stratus
- AI Providers: OpenAI API, Anthropic Claude API, Local Ollama (via Tailscale)
- Telephony: Twilio (Voice + SMS)
- SDK: zcatalyst-sdk-node

## Design Pattern: MVC (Model-View-Controller)

This project follows MVC strictly. Read CODING_RULES.md for full details.

- Model: Data access layer (ZCQL queries, Data Store operations)
- View: Slate frontend (React components, pages)
- Controller: Request handling, validation, response formatting
- Service: Business logic layer between Controller and Model

## Folder Structure

```
BCOne/
│
├── slate/                              # FRONTEND (Peny's territory)
│   ├── src/
│   │   ├── pages/
│   │   │   ├── PatientDashboardPage.jsx
│   │   │   ├── NCCDashboardPage.jsx
│   │   │   ├── ProviderPortalPage.jsx
│   │   │   ├── PatientDetailPage.jsx
│   │   │   ├── ReadingsHistoryPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── NotFoundPage.jsx
│   │   │
│   │   ├── components/
│   │   │   ├── patients/
│   │   │   │   ├── PatientListCard.jsx
│   │   │   │   ├── PatientSearchBar.jsx
│   │   │   │   ├── PatientStatusBadge.jsx
│   │   │   │   └── PatientFormModal.jsx
│   │   │   ├── readings/
│   │   │   │   ├── BPChartWeekly.jsx
│   │   │   │   ├── BPChartMonthly.jsx
│   │   │   │   ├── ReadingEntryForm.jsx
│   │   │   │   └── ReadingAlertBanner.jsx
│   │   │   ├── ai/
│   │   │   │   ├── AIChatPanel.jsx
│   │   │   │   ├── AIInsightCard.jsx
│   │   │   │   └── TranscriptViewer.jsx
│   │   │   ├── layout/
│   │   │   │   ├── AppHeader.jsx
│   │   │   │   ├── AppSidebar.jsx
│   │   │   │   ├── AppFooter.jsx
│   │   │   │   └── PageWrapper.jsx
│   │   │   └── shared/
│   │   │       ├── LoadingSpinner.jsx
│   │   │       ├── ErrorBoundary.jsx
│   │   │       ├── ConfirmDialog.jsx
│   │   │       ├── DataTable.jsx
│   │   │       └── Pagination.jsx
│   │   │
│   │   ├── hooks/
│   │   │   ├── usePatients.js
│   │   │   ├── useReadings.js
│   │   │   ├── useAuth.js
│   │   │   └── useAIChat.js
│   │   │
│   │   ├── services/
│   │   │   ├── apiClient.js            # Axios/fetch wrapper for backend calls
│   │   │   ├── patientApiService.js     # Patient API calls
│   │   │   ├── readingApiService.js     # Reading API calls
│   │   │   ├── authApiService.js        # Auth API calls
│   │   │   └── aiApiService.js          # AI feature API calls
│   │   │
│   │   ├── utils/
│   │   │   ├── dateFormatter.js
│   │   │   ├── bpCategoryHelper.js
│   │   │   ├── validationHelper.js
│   │   │   └── constants.js
│   │   │
│   │   └── styles/
│   │       ├── globals.css
│   │       └── theme.js
│   │
│   ├── public/
│   ├── package.json
│   └── next.config.js
│
├── appsail/                            # BACKEND API (Kulo's territory)
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── patientController.js
│   │   │   ├── readingController.js
│   │   │   ├── providerController.js
│   │   │   ├── callLogController.js
│   │   │   ├── taskController.js
│   │   │   └── authController.js
│   │   │
│   │   ├── models/
│   │   │   ├── PatientModel.js
│   │   │   ├── ReadingModel.js
│   │   │   ├── ProviderModel.js
│   │   │   ├── CallLogModel.js
│   │   │   ├── TaskModel.js
│   │   │   └── UserModel.js
│   │   │
│   │   ├── services/
│   │   │   ├── patientService.js
│   │   │   ├── readingService.js
│   │   │   ├── providerService.js
│   │   │   ├── callLogService.js
│   │   │   ├── taskService.js
│   │   │   ├── stratusService.js       # File upload/download logic
│   │   │   └── aiRoutingService.js     # AI provider routing (Peny can edit)
│   │   │
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js
│   │   │   ├── roleCheckMiddleware.js
│   │   │   ├── errorHandlerMiddleware.js
│   │   │   ├── requestLoggerMiddleware.js
│   │   │   └── rateLimiterMiddleware.js
│   │   │
│   │   ├── routes/
│   │   │   ├── patientRoutes.js
│   │   │   ├── readingRoutes.js
│   │   │   ├── providerRoutes.js
│   │   │   ├── callLogRoutes.js
│   │   │   ├── taskRoutes.js
│   │   │   ├── authRoutes.js
│   │   │   └── aiRoutes.js             # AI endpoints (Peny can edit)
│   │   │
│   │   ├── utils/
│   │   │   ├── responseHelper.js
│   │   │   ├── validationHelper.js
│   │   │   ├── zcqlBuilder.js          # ZCQL query builder utility
│   │   │   ├── errorCodes.js
│   │   │   └── constants.js
│   │   │
│   │   └── config/
│   │       ├── appConfig.js
│   │       └── aiProviderConfig.js     # AI provider settings (Peny can edit)
│   │
│   ├── app.js                          # Express app entry point
│   ├── package.json
│   └── app-config.json                 # Catalyst AppSail config
│
├── functions/                          # SERVERLESS FUNCTIONS
│   ├── PatientReminderCron/            # Kulo
│   │   ├── patientReminderCron.js
│   │   └── catalyst-config.json
│   │
│   ├── TwilioCallHandler/             # Kulo
│   │   ├── twilioCallHandler.js
│   │   └── catalyst-config.json
│   │
│   ├── ReadingAlertProcessor/         # Kulo
│   │   ├── readingAlertProcessor.js
│   │   └── catalyst-config.json
│   │
│   ├── AITranscriptAnalyzer/          # Peny
│   │   ├── aiTranscriptAnalyzer.js
│   │   └── catalyst-config.json
│   │
│   ├── AIInsightGenerator/            # Peny
│   │   ├── aiInsightGenerator.js
│   │   └── catalyst-config.json
│   │
│   └── DataMigrationJob/             # Shared (one-time use)
│       ├── dataMigrationJob.js
│       └── catalyst-config.json
│
├── docs/
│   ├── api-contracts.md               # API shapes agreed by both devs
│   ├── data-store-schema.md           # Table definitions
│   └── deployment-checklist.md
│
├── catalyst.json
├── CLAUDE.md                          # This file
├── CODING_RULES.md                    # Coding standards (read this too)
├── .gitignore
└── README.md
```

## File Naming Rules

- Pages: `PascalCase` + `Page` suffix → `PatientDashboardPage.jsx`
- Components: `PascalCase` → `PatientListCard.jsx`
- Controllers: `camelCase` + `Controller` suffix → `patientController.js`
- Models: `PascalCase` + `Model` suffix → `PatientModel.js`
- Services: `camelCase` + `Service` suffix → `patientService.js`
- Middleware: `camelCase` + `Middleware` suffix → `authMiddleware.js`
- Routes: `camelCase` + `Routes` suffix → `patientRoutes.js`
- Utilities: `camelCase` + `Helper`/descriptive suffix → `dateFormatter.js`
- Hooks: `camelCase` with `use` prefix → `usePatients.js`
- Functions: `PascalCase` folder name → `AITranscriptAnalyzer/aiTranscriptAnalyzer.js`
- Config files: `camelCase` → `appConfig.js`

**NEVER use generic names like index.js for business logic files.**
The only acceptable index.js is the entry point file if required by the framework.

## Data Store Tables

```
Patients
├── ROWID (auto)
├── patient_id (varchar, unique)
├── first_name (varchar)
├── last_name (varchar)
├── dob (varchar, YYYY-MM-DD)
├── phone (varchar)
├── email (varchar)
├── provider_id (foreign key → Providers)
├── ncc_id (varchar)
├── status (varchar: active|inactive|critical|discharged)
├── created_at (varchar, ISO timestamp)
└── updated_at (varchar, ISO timestamp)

Readings
├── ROWID (auto)
├── reading_id (varchar, unique)
├── patient_id (foreign key → Patients)
├── systolic (int)
├── diastolic (int)
├── pulse (int)
├── reading_source (varchar: device|manual|call)
├── notes (text)
├── recorded_at (varchar, ISO timestamp)
└── created_at (varchar, ISO timestamp)

Providers
├── ROWID (auto)
├── provider_id (varchar, unique)
├── first_name (varchar)
├── last_name (varchar)
├── email (varchar)
├── phone (varchar)
├── role (varchar: physician|nurse|ncc_admin|admin)
├── ncc_id (varchar)
├── status (varchar: active|inactive)
└── created_at (varchar, ISO timestamp)

CallLogs
├── ROWID (auto)
├── call_id (varchar, unique)
├── patient_id (foreign key → Patients)
├── call_type (varchar: inbound|outbound)
├── call_status (varchar: completed|missed|failed)
├── duration_seconds (int)
├── transcript (text)
├── ai_summary (text)
├── recording_url (varchar)
├── created_at (varchar, ISO timestamp)
└── updated_at (varchar, ISO timestamp)

Tasks
├── ROWID (auto)
├── task_id (varchar, unique)
├── patient_id (foreign key → Patients)
├── assigned_to (foreign key → Providers)
├── task_type (varchar: follow_up|review|escalation|call_back)
├── priority (varchar: low|medium|high|critical)
├── status (varchar: pending|in_progress|completed|cancelled)
├── description (text)
├── due_date (varchar, ISO timestamp)
├── completed_at (varchar, ISO timestamp)
├── created_by (varchar)
└── created_at (varchar, ISO timestamp)
```

## Environment Variables

```
OPENAI_API_KEY          → OpenAI API key
ANTHROPIC_API_KEY       → Claude API key
TWILIO_ACCOUNT_SID      → Twilio account SID
TWILIO_AUTH_TOKEN        → Twilio auth token
TWILIO_PHONE_NUMBER     → Twilio phone number
OLLAMA_BASE_URL         → Local Ollama endpoint (via Tailscale)
APP_ENV                 → development | production
```

## API Response Format (Always Follow This)

```javascript
// Success
{
  "status": "success",
  "data": { ... },
  "message": "Patients retrieved successfully"
}

// Error
{
  "status": "error",
  "error": {
    "code": "PATIENT_NOT_FOUND",
    "message": "No patient found with the given ID"
  }
}

// Paginated
{
  "status": "success",
  "data": {
    "items": [ ... ],
    "pagination": {
      "total": 1500,
      "page": 1,
      "limit": 20,
      "totalPages": 75
    }
  }
}
```

## PHI Data Rules (CRITICAL)

- NEVER log PHI (patient names, DOB, phone numbers, readings) to console in production
- NEVER send raw PHI to cloud AI providers (OpenAI, Claude) — de-identify first
- Local Ollama (via Tailscale) CAN receive PHI — it stays on the Mac Mini
- Always use HTTPS for API calls
- Sanitize all user inputs before ZCQL queries

## Git Rules

- Always work on a feature branch: `feature/peny-*` or `feature/kulo-*`
- Never push directly to `main` or `develop`
- Commit messages follow: `type(scope): description`
- Pull develop into your branch daily
- Create Pull Request for review before merging
- Peny is the designated deployer to Catalyst

## Code Rules

Read `CODING_RULES.md` for complete coding standards. Key points:
- MVC pattern strictly followed
- Descriptive file names (NEVER generic index.js for logic)
- async/await everywhere (no callbacks, no .then chains in backend)
- All functions must have JSDoc comments
- Error handling with try/catch in every controller and service method
