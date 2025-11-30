import { logout } from "../utils/auth";

// #region Configuration & Helpers

// Base API URL - Should be moved to environment variables in production
const BASE_URL = import.meta.env.VITE_API_URL || "https://localhost:7135";
const API_URL = `${BASE_URL}/api`;

/**
 * Helper function to construct authentication headers.
 * Retrieves the JWT token from localStorage.
 */
const getAuthHeader = () => {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
};

/**
 * Generic response handler for fetch requests.
 * Parses JSON, checks for errors, and handles 401 Unauthorized globally.
 */
const handleResponse = async (response) => {
  const text = await response.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
    // eslint-disable-next-line no-unused-vars
  } catch (err) {
    data = text;
  }

  if (!response.ok) {
    const errorMessage = (data && data.message) || data || response.statusText;

    // Global 401 Handling (Session Expired)
    if (response.status === 401) {
      console.error("Token expired or invalid");
      alert("Session expired. Please log in again.");
      logout(); // Call auth utility to clear local storage/redirect
      return; // Stop execution
    }

    throw new Error(errorMessage);
  }

  return data || [];
};

// #endregion

// #region Schedule API Methods

/**
 * Fetches the user's work/teaching schedules.
 * Endpoint: GET /api/WorkSchedules/my
 * @returns {Promise<Array>} List of schedule items
 */
export const getMySchedules = async () => {
  const response = await fetch(`${API_URL}/WorkSchedules/my`, {
    method: "GET",
    headers: getAuthHeader(),
  });
  return handleResponse(response);
};

/**
 * Creates a new schedule item.
 * Endpoint: POST /api/WorkSchedules
 * @param {Object} scheduleData - The schedule data (matches CreateWorkScheduleDto)
 * @returns {Promise<Object>} The created schedule object
 */
export const createSchedule = async (scheduleData) => {
  const response = await fetch(`${API_URL}/WorkSchedules`, {
    method: "POST",
    headers: getAuthHeader(),
    body: JSON.stringify(scheduleData),
  });
  return handleResponse(response);
};

/**
 * Deletes a schedule item by ID.
 * Endpoint: DELETE /api/WorkSchedules/{id}
 * @param {string} id - The ID of the schedule to delete
 * @returns {Promise<boolean>} True if successful
 */
export const deleteSchedule = async (id) => {
  const response = await fetch(`${API_URL}/WorkSchedules/${id}`, {
    method: "DELETE",
    headers: getAuthHeader(),
  });
  if (response.status === 204) return true;
  return handleResponse(response);
};

/**
 * Updates the status of a schedule (e.g., Completed, Canceled).
 * Endpoint: PATCH /api/WorkSchedules/{id}/status
 * @param {string} id - The ID of the schedule
 * @param {string} status - The new status
 * @param {string|null} cancelReason - Reason for cancellation (optional)
 * @returns {Promise<boolean>} True if successful
 */
export const updateScheduleStatus = async (id, status, cancelReason = null) => {
  const response = await fetch(`${API_URL}/WorkSchedules/${id}/status`, {
    method: "PATCH",
    headers: getAuthHeader(),
    body: JSON.stringify({ status, cancelReason }),
  });
  if (response.status === 204) return true;
  return handleResponse(response);
};

/**
 * Updates schedule details (e.g., used for Drag & Drop resizing/moving).
 * Endpoint: PUT /api/WorkSchedules/{id}
 * @param {string} id - The ID of the schedule
 * @param {Object} updateData - The data to update (startTime, endTime, etc.)
 * @returns {Promise<boolean>} True if successful
 */
export const updateWorkSchedule = async (id, updateData) => {
  const response = await fetch(`${API_URL}/WorkSchedules/${id}`, {
    method: "PUT",
    headers: getAuthHeader(),
    body: JSON.stringify(updateData),
  });
  if (response.status === 204) return true;
  return handleResponse(response);
};

/**
 * Saves attendance and lesson log for a specific schedule.
 * Endpoint: PATCH /api/WorkSchedules/{id}/attendance
 * @param {string} id - The ID of the schedule
 * @param {Object} data - Attendance data (lessonLog, attendance list)
 * @returns {Promise<boolean>} True if successful
 */
export const saveAttendance = async (id, data) => {
  const response = await fetch(`${API_URL}/WorkSchedules/${id}/attendance`, {
    method: "PATCH",
    headers: getAuthHeader(),
    body: JSON.stringify(data),
  });
  if (response.status === 204) return true;
  return handleResponse(response);
};

// #endregion
