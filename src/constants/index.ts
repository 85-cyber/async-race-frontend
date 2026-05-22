// API connection base URL
export const BASE_URL = "http://127.0.0.1:3000";

// Pagination limits requested by the task requirements
export const PAGINATION_LIMITS = {
  GARAGE_LIMIT: 7,
  WINNERS_LIMIT: 10,
} as const;

// Engine status strings for PATCH requests
export const ENGINE_STATUS = {
  STARTED: "started",
  STOPPED: "stopped",
  DRIVE: "drive",
} as const;

// HTTP response codes to avoid magic numbers in conditional statements
export const HTTP_STATUS_CODES = {
  STATUS_OK: 200,
  STATUS_INTERNAL_ERROR: 500,
} as const;
