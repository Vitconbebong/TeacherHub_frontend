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
 * Parses JSON safely and handles 401 Unauthorized globally.
 */
const handleResponse = async (response) => {
  const text = await response.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
    // eslint-disable-next-line no-unused-vars
  } catch (err) {
    // If response is not JSON, treat text as message
    data = { message: text };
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

// #region Student Portal API Methods

/**
 * Fetches the profile information for the logged-in student (or parent's student view).
 * Endpoint: GET /api/my-profile/student
 * @returns {Promise<Object>} Student profile data
 */
export const getMyStudentProfile = async () => {
  const response = await fetch(`${API_URL}/my-profile/student`, {
    headers: getAuthHeader(),
  });
  return handleResponse(response);
};

/**
 * Fetches the scores/transcript for the logged-in student.
 * Endpoint: GET /api/my-profile/scores
 * @returns {Promise<Array>} List of scores
 */
export const getMyScores = async () => {
  const response = await fetch(`${API_URL}/my-profile/scores`, {
    headers: getAuthHeader(),
  });
  return handleResponse(response);
};

/**
 * Fetches announcements relevant to the logged-in student.
 * Endpoint: GET /api/my-profile/announcements
 * @returns {Promise<Array>} List of announcements
 */
export const getMyAnnouncements = async () => {
  const response = await fetch(`${API_URL}/my-profile/announcements`, {
    headers: getAuthHeader(),
  });
  return handleResponse(response);
};

// #endregion
