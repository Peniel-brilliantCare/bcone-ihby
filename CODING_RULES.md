# CODING_RULES.md - BCOne Coding Standards

## 1. Design Pattern: MVC (Model-View-Controller)

Every feature follows this flow strictly:

```
Request → Route → Controller → Service → Model → Data Store
                                                      │
Response ← Route ← Controller ← Service ← Model ←────┘
```

### Layer Responsibilities

**Route** (`patientRoutes.js`)
- Define HTTP endpoints only
- No business logic here
- Maps URL paths to controller methods

```javascript
// patientRoutes.js — CORRECT
import express from "express";
import { PatientController } from "../controllers/patientController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();
const patientController = new PatientController();

router.get("/patients", authMiddleware, patientController.getAllPatients);
router.get("/patients/:patientId", authMiddleware, patientController.getPatientById);
router.post("/patients", authMiddleware, patientController.createPatient);
router.put("/patients/:patientId", authMiddleware, patientController.updatePatient);
router.delete("/patients/:patientId", authMiddleware, patientController.deletePatient);

export default router;
```

**Controller** (`patientController.js`)
- Receives request, extracts parameters
- Calls service layer
- Formats and sends response
- Handles HTTP-level errors (400, 404, 500)
- NEVER contains database queries or business logic

```javascript
// patientController.js — CORRECT
import { PatientService } from "../services/patientService.js";
import { sendSuccess, sendError } from "../utils/responseHelper.js";

export class PatientController {
  constructor() {
    this.patientService = new PatientService();
  }

  /**
   * Get all patients with optional filters
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  getAllPatients = async (req, res) => {
    try {
      const { status, providerId, search, page, limit } = req.query;
      const filters = { status, providerId, search };
      const pagination = { page: parseInt(page) || 1, limit: parseInt(limit) || 20 };

      const result = await this.patientService.getAllPatients(filters, pagination);
      return sendSuccess(res, result, "Patients retrieved successfully");

    } catch (error) {
      return sendError(res, error.code || "INTERNAL_ERROR", error.message, error.statusCode || 500);
    }
  };
}
```

**Service** (`patientService.js`)
- Contains ALL business logic
- Validates data rules (not just format, but business rules)
- Calls model layer for data access
- Orchestrates multiple models if needed
- NEVER touches req/res objects

```javascript
// patientService.js — CORRECT
import { PatientModel } from "../models/PatientModel.js";
import { ReadingModel } from "../models/ReadingModel.js";
import { generateUniqueId } from "../utils/idGenerator.js";

export class PatientService {
  constructor() {
    this.patientModel = new PatientModel();
    this.readingModel = new ReadingModel();
  }

  /**
   * Retrieve all patients with optional filters and pagination
   * @param {Object} filters - Filter criteria (status, providerId, search)
   * @param {Object} pagination - Pagination params (page, limit)
   * @returns {Object} Paginated patient list
   */
  async getAllPatients(filters, pagination) {
    const patients = await this.patientModel.findAll(filters, pagination);
    const total = await this.patientModel.countAll(filters);

    return {
      items: patients,
      pagination: {
        total,
        page: pagination.page,
        limit: pagination.limit,
        totalPages: Math.ceil(total / pagination.limit),
      },
    };
  }

  /**
   * Create a new patient record
   * @param {Object} patientData - Patient information
   * @returns {Object} Created patient record
   * @throws {Error} If validation fails
   */
  async createPatient(patientData) {
    // Business validation
    const existingPatient = await this.patientModel.findByPhone(patientData.phone);
    if (existingPatient) {
      const error = new Error("A patient with this phone number already exists");
      error.code = "PATIENT_DUPLICATE_PHONE";
      error.statusCode = 409;
      throw error;
    }

    const patient = {
      patient_id: generateUniqueId("PAT"),
      ...patientData,
      status: "active",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    return await this.patientModel.create(patient);
  }
}
```

**Model** (`PatientModel.js`)
- Data access ONLY (ZCQL queries, Data Store SDK calls)
- No business logic
- No HTTP awareness
- Returns raw data objects

```javascript
// PatientModel.js — CORRECT
export class PatientModel {
  constructor() {
    this.tableName = "Patients";
  }

  /**
   * Find all patients matching the given filters with pagination
   * @param {Object} filters - Query filters
   * @param {Object} pagination - Page and limit
   * @returns {Array} List of patient records
   */
  async findAll(filters, pagination) {
    const catalystApp = catalyst.initialize(req);
    const zcql = catalystApp.zcql();

    let query = `SELECT * FROM ${this.tableName} WHERE 1=1`;
    const conditions = [];

    if (filters.status) {
      conditions.push(`status = '${filters.status}'`);
    }
    if (filters.providerId) {
      conditions.push(`provider_id = '${filters.providerId}'`);
    }
    if (filters.search) {
      conditions.push(`(first_name LIKE '%${filters.search}%' OR last_name LIKE '%${filters.search}%')`);
    }

    if (conditions.length > 0) {
      query += ` AND ${conditions.join(" AND ")}`;
    }

    const offset = (pagination.page - 1) * pagination.limit;
    query += ` LIMIT ${offset}, ${pagination.limit}`;

    const result = await zcql.executeZCQLQuery(query);
    return result.map((row) => row[this.tableName]);
  }

  /**
   * Find a single patient by their unique patient_id
   * @param {string} patientId - The patient's unique identifier
   * @returns {Object|null} Patient record or null if not found
   */
  async findById(patientId) {
    const zcql = catalystApp.zcql();
    const query = `SELECT * FROM ${this.tableName} WHERE patient_id = '${patientId}'`;
    const result = await zcql.executeZCQLQuery(query);
    return result.length > 0 ? result[0][this.tableName] : null;
  }

  /**
   * Insert a new patient record into the Data Store
   * @param {Object} patientData - Complete patient data object
   * @returns {Object} The created patient record with ROWID
   */
  async create(patientData) {
    const dataStore = catalystApp.datastore();
    const table = dataStore.table(this.tableName);
    return await table.insertRow(patientData);
  }
}
```

**View** (Slate/React — `PatientListCard.jsx`)
- UI rendering only
- Calls hooks/services for data
- No direct API calls in components (use hooks or service layer)

---

## 2. File Naming Conventions

### Backend (AppSail + Functions)

| File Type | Convention | Example |
|---|---|---|
| Routes | camelCase + `Routes` | `patientRoutes.js` |
| Controllers | camelCase + `Controller` | `patientController.js` |
| Models | PascalCase + `Model` | `PatientModel.js` |
| Services | camelCase + `Service` | `patientService.js` |
| Middleware | camelCase + `Middleware` | `authMiddleware.js` |
| Utilities | camelCase + descriptive name | `dateFormatter.js`, `responseHelper.js` |
| Config | camelCase + `Config` | `appConfig.js` |
| Constants | camelCase | `errorCodes.js`, `constants.js` |

### Frontend (Slate)

| File Type | Convention | Example |
|---|---|---|
| Pages | PascalCase + `Page` | `PatientDashboardPage.jsx` |
| Components | PascalCase | `PatientListCard.jsx`, `BPChartWeekly.jsx` |
| Hooks | camelCase + `use` prefix | `usePatients.js`, `useAuth.js` |
| Services | camelCase + `Service` | `patientApiService.js` |
| Utilities | camelCase | `dateFormatter.js`, `bpCategoryHelper.js` |
| Styles | camelCase or kebab-case | `globals.css`, `patient-dashboard.css` |

### Functions (Serverless)

| Item | Convention | Example |
|---|---|---|
| Folder | PascalCase descriptive name | `AITranscriptAnalyzer/` |
| Main file | camelCase matching folder | `aiTranscriptAnalyzer.js` |
| Config | exact name | `catalyst-config.json` |

### Forbidden Names

- `index.js` for business logic (only for framework entry points)
- `helper.js` without a prefix (use `dateFormatter.js` not `helper.js`)
- `utils.js` as a catch-all (split into specific utility files)
- `data.js` or `stuff.js` (meaningless names)
- Single letter variables except in loops (`i`, `j`, `k`)

---

## 3. Variable and Function Naming

### Variables

```javascript
// CORRECT
const patientList = await patientService.getAllPatients();
const isPatientActive = patient.status === "active";
const totalReadingsCount = readings.length;
const hasHighBloodPressure = systolic > 140 || diastolic > 90;
const formattedDate = formatToISO(rawDate);

// WRONG
const data = await patientService.getAllPatients();   // too vague
const x = patient.status === "active";               // meaningless
const cnt = readings.length;                          // abbreviated
const flag = systolic > 140;                          // what flag?
const temp = formatToISO(rawDate);                    // temp what?
```

### Functions

```javascript
// CORRECT — verb + noun, describes what it does
async function fetchPatientById(patientId) { ... }
function calculateAverageBP(readings) { ... }
function formatDateToDisplay(isoDate) { ... }
function validateReadingInput(readingData) { ... }
function buildPaginatedResponse(items, total, page, limit) { ... }
function isReadingCritical(systolic, diastolic) { ... }

// WRONG
async function getData(id) { ... }           // get what data?
function calc(readings) { ... }              // calc what?
function process(data) { ... }               // process how?
function doStuff() { ... }                   // meaningless
function handle(req) { ... }                 // handle what?
```

### Boolean Variables and Functions

Always use `is`, `has`, `can`, `should` prefixes:

```javascript
const isActive = true;
const hasPermission = user.role === "admin";
const canEditPatient = checkPermission(user, "edit_patient");
const shouldSendAlert = systolic > 180;

function isPatientEligible(patient) { ... }
function hasValidSubscription(provider) { ... }
```

### Constants

Use UPPER_SNAKE_CASE for true constants:

```javascript
const MAX_READINGS_PER_PAGE = 50;
const BP_CRITICAL_SYSTOLIC = 180;
const BP_CRITICAL_DIASTOLIC = 120;
const API_TIMEOUT_MS = 30000;
const SUPPORTED_ROLES = ["physician", "nurse", "ncc_admin", "admin"];
```

---

## 4. JSDoc Comments (Required on All Functions)

Every function MUST have a JSDoc comment describing what it does, its parameters, and return value.

```javascript
/**
 * Calculate the average blood pressure from a list of readings
 * within a specified date range.
 *
 * @param {Array<Object>} readings - Array of reading objects
 * @param {string} readings[].systolic - Systolic BP value
 * @param {string} readings[].diastolic - Diastolic BP value
 * @param {string} startDate - Start date in ISO format
 * @param {string} endDate - End date in ISO format
 * @returns {{ avgSystolic: number, avgDiastolic: number, count: number }}
 * @throws {Error} If readings array is empty
 *
 * @example
 * const avg = calculateAverageBP(readings, "2026-01-01", "2026-01-31");
 * // Returns: { avgSystolic: 128, avgDiastolic: 82, count: 15 }
 */
function calculateAverageBP(readings, startDate, endDate) {
  // implementation
}
```

For simple utility functions, a shorter comment is acceptable:

```javascript
/** Format an ISO date string to "Mar 05, 2026" display format */
function formatDateToDisplay(isoDate) {
  // implementation
}
```

---

## 5. Error Handling

### Always Use try/catch in Controllers and Services

```javascript
// CORRECT
async getAllPatients(req, res) {
  try {
    const result = await this.patientService.getAllPatients();
    return sendSuccess(res, result);
  } catch (error) {
    console.error(`[PatientController.getAllPatients] Error: ${error.message}`);
    return sendError(res, error.code || "INTERNAL_ERROR", error.message);
  }
}

// WRONG — no error handling
async getAllPatients(req, res) {
  const result = await this.patientService.getAllPatients();
  res.json(result);
}
```

### Custom Error Classes

```javascript
// utils/AppError.js
export class AppError extends Error {
  /**
   * Create an application-specific error
   * @param {string} message - Human-readable error message
   * @param {string} code - Machine-readable error code
   * @param {number} statusCode - HTTP status code
   */
  constructor(message, code, statusCode = 500) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;
    this.name = "AppError";
  }
}

// Usage in service:
throw new AppError(
  "Patient not found",
  "PATIENT_NOT_FOUND",
  404
);
```

### Standard Error Codes

```javascript
// utils/errorCodes.js
export const ERROR_CODES = {
  // Authentication
  AUTH_REQUIRED: { code: "AUTH_REQUIRED", status: 401 },
  AUTH_FORBIDDEN: { code: "AUTH_FORBIDDEN", status: 403 },
  AUTH_TOKEN_EXPIRED: { code: "AUTH_TOKEN_EXPIRED", status: 401 },

  // Patient
  PATIENT_NOT_FOUND: { code: "PATIENT_NOT_FOUND", status: 404 },
  PATIENT_DUPLICATE_PHONE: { code: "PATIENT_DUPLICATE_PHONE", status: 409 },
  PATIENT_INVALID_STATUS: { code: "PATIENT_INVALID_STATUS", status: 400 },

  // Reading
  READING_NOT_FOUND: { code: "READING_NOT_FOUND", status: 404 },
  READING_INVALID_VALUES: { code: "READING_INVALID_VALUES", status: 400 },

  // General
  VALIDATION_ERROR: { code: "VALIDATION_ERROR", status: 400 },
  INTERNAL_ERROR: { code: "INTERNAL_ERROR", status: 500 },
  RATE_LIMIT_EXCEEDED: { code: "RATE_LIMIT_EXCEEDED", status: 429 },
};
```

---

## 6. Response Helper (Use This Everywhere)

```javascript
// utils/responseHelper.js

/**
 * Send a standardized success response
 * @param {Object} res - Express response object
 * @param {*} data - Response data payload
 * @param {string} [message] - Optional success message
 * @param {number} [statusCode=200] - HTTP status code
 */
export function sendSuccess(res, data, message = "Success", statusCode = 200) {
  return res.status(statusCode).json({
    status: "success",
    data,
    message,
  });
}

/**
 * Send a standardized error response
 * @param {Object} res - Express response object
 * @param {string} code - Error code from errorCodes.js
 * @param {string} message - Human-readable error message
 * @param {number} [statusCode=500] - HTTP status code
 */
export function sendError(res, code, message, statusCode = 500) {
  return res.status(statusCode).json({
    status: "error",
    error: { code, message },
  });
}
```

---

## 7. Import Order

Always organize imports in this order, with a blank line between groups:

```javascript
// 1. Node.js built-in modules
import path from "path";
import fs from "fs";

// 2. Third-party packages
import express from "express";
import axios from "axios";

// 3. Catalyst SDK
import catalyst from "zcatalyst-sdk-node";

// 4. Internal modules — controllers, services, models
import { PatientController } from "./controllers/patientController.js";
import { PatientService } from "./services/patientService.js";

// 5. Utilities and constants
import { sendSuccess, sendError } from "./utils/responseHelper.js";
import { ERROR_CODES } from "./utils/errorCodes.js";
```

---

## 8. Code Formatting Rules

- Indentation: 2 spaces (not tabs)
- Semicolons: always use them
- Quotes: double quotes for strings
- Max line length: 100 characters (soft limit)
- Trailing commas: yes, in objects and arrays
- Blank lines: one blank line between functions, two between sections
- Curly braces: same line (K&R style)

```javascript
// CORRECT
if (isActive) {
  doSomething();
} else {
  doOtherThing();
}

// WRONG
if (isActive)
{
  doSomething();
}
```

---

## 9. Frontend (Slate/React) Rules

### Component Structure

```jsx
// PatientListCard.jsx — follow this structure
import { useState, useEffect } from "react";
import { formatDateToDisplay } from "../utils/dateFormatter.js";
import { PatientStatusBadge } from "./PatientStatusBadge.jsx";

/**
 * Displays a single patient's summary information as a card.
 * Used in the patient list view on the dashboard.
 *
 * @param {Object} props
 * @param {Object} props.patient - Patient data object
 * @param {Function} props.onSelect - Callback when card is clicked
 */
export function PatientListCard({ patient, onSelect }) {
  const { firstName, lastName, status, lastReadingDate } = patient;

  const handleCardClick = () => {
    onSelect(patient.patientId);
  };

  return (
    <div className="patient-card" onClick={handleCardClick}>
      <h3>{firstName} {lastName}</h3>
      <PatientStatusBadge status={status} />
      <p>Last reading: {formatDateToDisplay(lastReadingDate)}</p>
    </div>
  );
}
```

### Hook Pattern

```javascript
// hooks/usePatients.js
import { useState, useEffect } from "react";
import { patientApiService } from "../services/patientApiService.js";

/**
 * Custom hook for fetching and managing patient list data.
 * Handles loading state, errors, and pagination.
 *
 * @param {Object} filters - Filter criteria
 * @returns {{ patients: Array, loading: boolean, error: string|null, refetch: Function }}
 */
export function usePatients(filters = {}) {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await patientApiService.getAll(filters);
      setPatients(response.data.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, [JSON.stringify(filters)]);

  return { patients, loading, error, refetch: fetchPatients };
}
```

### API Service Pattern (Frontend)

```javascript
// services/patientApiService.js
import { apiClient } from "./apiClient.js";

/**
 * Patient API service — handles all patient-related HTTP requests.
 * Used by hooks and components to communicate with the backend.
 */
export const patientApiService = {
  /**
   * Fetch all patients with optional filters
   * @param {Object} filters - Query parameters (status, search, page, limit)
   * @returns {Promise<Object>} API response with patient list
   */
  async getAll(filters = {}) {
    return apiClient.get("/api/patients", { params: filters });
  },

  /**
   * Fetch a single patient by ID
   * @param {string} patientId - The patient's unique identifier
   * @returns {Promise<Object>} API response with patient details
   */
  async getById(patientId) {
    return apiClient.get(`/api/patients/${patientId}`);
  },

  /**
   * Create a new patient
   * @param {Object} patientData - Patient form data
   * @returns {Promise<Object>} API response with created patient
   */
  async create(patientData) {
    return apiClient.post("/api/patients", patientData);
  },
};
```

---

## 10. Things to NEVER Do

| Never | Do This Instead |
|---|---|
| Hardcode API keys | Use environment variables |
| Use `var` | Use `const` or `let` |
| Use callbacks | Use `async/await` |
| Use `.then().catch()` in backend | Use `try/catch` with `async/await` |
| Use `console.log` for production logging | Use a structured logger with levels |
| Return inconsistent response shapes | Always use `sendSuccess` / `sendError` |
| Put business logic in controllers | Put it in the service layer |
| Put SQL/ZCQL in controllers | Put it in the model layer |
| Name files `index.js` for logic | Use descriptive names |
| Skip error handling | Every async call needs try/catch |
| Commit `node_modules` | Add to `.gitignore` |
| Commit `.env` files | Add to `.gitignore` |
| Log PHI data | Redact sensitive fields before logging |
| Send PHI to cloud AI without de-identification | De-identify first or use local Ollama |
| Push to main or develop directly | Always use feature branches + PR |

---

## 11. .gitignore Template

```
node_modules/
.env
.env.local
.env.production
.DS_Store
*.log
dist/
build/
.next/
.catalyst/
coverage/
*.swp
*.swo
.idea/
.vscode/
```

---

## 12. Code Review Checklist

Before approving a Pull Request, verify:

- [ ] Follows MVC pattern (logic in correct layer)
- [ ] File names match naming convention
- [ ] All functions have JSDoc comments
- [ ] Error handling present (try/catch)
- [ ] Uses sendSuccess/sendError for responses
- [ ] No hardcoded values (use constants)
- [ ] No PHI in logs or console output
- [ ] No generic variable names (data, temp, x)
- [ ] Imports are organized correctly
- [ ] No direct database calls in controllers
- [ ] No business logic in routes
- [ ] Commit messages follow convention
