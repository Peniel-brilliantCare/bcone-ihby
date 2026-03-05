export const BP_CATEGORIES = {
  NORMAL: { label: "Normal", maxSystolic: 120, maxDiastolic: 80 },
  ELEVATED: { label: "Elevated", maxSystolic: 129, maxDiastolic: 80 },
  HIGH_STAGE_1: { label: "High Stage 1", maxSystolic: 139, maxDiastolic: 89 },
  HIGH_STAGE_2: { label: "High Stage 2", maxSystolic: 180, maxDiastolic: 120 },
  CRISIS: { label: "Hypertensive Crisis", maxSystolic: Infinity, maxDiastolic: Infinity },
};

export const PATIENT_STATUSES = ["active", "inactive", "critical", "discharged"];
export const PROVIDER_ROLES = ["physician", "nurse", "ncc_admin", "admin"];
export const TASK_PRIORITIES = ["low", "medium", "high", "critical"];
export const TASK_STATUSES = ["pending", "in_progress", "completed", "cancelled"];
export const MAX_PAGE_SIZE = 50;
export const DEFAULT_PAGE_SIZE = 20;
