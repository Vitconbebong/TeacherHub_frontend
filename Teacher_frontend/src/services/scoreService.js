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

// #region Score API Methods

/**
 * Fetches all scores/assessments for a specific student.
 * Endpoint: GET /api/Scores/student/{studentId}
 * @param {string} studentId - The ID of the student
 * @returns {Promise<Array>} List of scores
 */
export const getStudentScores = async (studentId) => {
  const response = await fetch(`${API_URL}/Scores/student/${studentId}`, {
    method: "GET",
    headers: getAuthHeader(),
  });
  return handleResponse(response);
};

/**
 * Creates a new score/assessment entry.
 * Endpoint: POST /api/Scores
 * @param {Object} scoreData - The score data (subjectId, scoreType, scoreValue, comment, etc.)
 * @returns {Promise<Object>} The created score object
 */
export const createScoreEntry = async (scoreData) => {
  const response = await fetch(`${API_URL}/Scores`, {
    method: "POST",
    headers: getAuthHeader(),
    body: JSON.stringify(scoreData),
  });
  return handleResponse(response);
};

/**
 * Updates an existing score entry.
 * Endpoint: PUT /api/Scores/{id}
 * @param {string} id - The ID of the score entry
 * @param {Object} scoreData - The updated score data
 * @returns {Promise<boolean>} True if successful
 */
export const updateScoreEntry = async (id, scoreData) => {
  const response = await fetch(`${API_URL}/Scores/${id}`, {
    method: "PUT",
    headers: getAuthHeader(),
    body: JSON.stringify(scoreData),
  });

  if (response.status === 204) return true;
  return handleResponse(response);
};

/**
 * Deletes a score entry by ID.
 * Endpoint: DELETE /api/Scores/{id}
 * @param {string} id - The ID of the score entry to delete
 * @returns {Promise<boolean>} True if successful
 */
export const deleteScoreEntry = async (id) => {
  const response = await fetch(`${API_URL}/Scores/${id}`, {
    method: "DELETE",
    headers: getAuthHeader(),
  });

  if (response.status === 204) return true;
  return handleResponse(response);
};

// #endregion
