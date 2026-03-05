# BCOne API Contracts

## Standard Response Format
Success: { "status": "success", "data": {}, "message": "" }
Error: { "status": "error", "error": { "code": "", "message": "" } }

## Endpoints
- GET    /api/patients              - List all patients (paginated)
- GET    /api/patients/:patientId   - Get single patient
- POST   /api/patients              - Create patient
- PUT    /api/patients/:patientId   - Update patient
- DELETE /api/patients/:patientId   - Delete patient
- GET    /api/readings?patientId=X  - Get readings for patient
- POST   /api/readings              - Create reading
- GET    /api/providers             - List providers
- GET    /api/calls?patientId=X     - Get call history
- POST   /api/calls                 - Log a call
- GET    /api/tasks?assignedTo=X    - Get tasks
- POST   /api/tasks                 - Create task
- PUT    /api/tasks/:taskId         - Update task
- POST   /api/ai/analyze-transcript - Analyze call transcript
- POST   /api/ai/patient-insight    - Generate patient insight
