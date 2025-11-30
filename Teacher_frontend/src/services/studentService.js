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

// #region Student API Methods

/**
 * Fetches all students associated with the current user (e.g., across all classes).
 * Endpoint: GET /api/classes/students
 * @returns {Promise<Array>} List of students
 */
export const getMyStudents = async () => {
  const response = await fetch(`${API_URL}/classes/students`, {
    method: "GET",
    headers: getAuthHeader(),
  });
  return handleResponse(response);
};

/**
 * Fetches a specific student's profile by ID.
 * Endpoint: GET /api/students/{id}
 * @param {string} id - The ID of the student
 * @returns {Promise<Object>} Student profile data
 */
export const getStudentProfile = async (id) => {
  const response = await fetch(`${API_URL}/students/${id}`, {
    method: "GET",
    headers: getAuthHeader(),
  });
  return handleResponse(response);
};

/**
 * Fetches the list of students for a specific class.
 * Endpoint: GET /api/classes/{classId}/students
 * @param {string} classId - The ID of the class
 * @returns {Promise<Array>} List of students in the class
 */
export const getStudentsByClassId = async (classId) => {
  const response = await fetch(`${API_URL}/classes/${classId}/students`, {
    method: "GET",
    headers: getAuthHeader(),
  });
  return handleResponse(response);
};

/**
 * Adds a new student to a class (and creates parent account).
 * Endpoint: POST /api/classes/students
 * @param {Object} studentData - Student creation DTO
 * @returns {Promise<Object>} The created student object
 */
export const addStudentToClass = async (studentData) => {
  const response = await fetch(`${API_URL}/classes/students`, {
    method: "POST",
    headers: getAuthHeader(),
    body: JSON.stringify(studentData),
  });
  return handleResponse(response);
};

/**
 * Updates a student's information within a specific class.
 * Endpoint: PUT /api/classes/{classId}/students/{studentId}
 * @param {string} classId - The ID of the class
 * @param {string} studentId - The ID of the student
 * @param {Object} studentData - Updated student data
 * @returns {Promise<boolean>} True if successful
 */
export const updateStudentInClass = async (classId, studentId, studentData) => {
  const response = await fetch(
    `${API_URL}/classes/${classId}/students/${studentId}`,
    {
      method: "PUT",
      headers: getAuthHeader(),
      body: JSON.stringify(studentData),
    }
  );

  if (response.status === 204) {
    return true;
  }
  return handleResponse(response);
};

/**
 * Removes a student from a specific class.
 * Endpoint: DELETE /api/classes/{classId}/students/{studentId}
 * @param {string} classId - The ID of the class
 * @param {string} studentId - The ID of the student
 * @returns {Promise<boolean>} True if successful
 */
export const deleteStudentFromClass = async (classId, studentId) => {
  const response = await fetch(
    `${API_URL}/classes/${classId}/students/${studentId}`,
    {
      method: "DELETE",
      headers: getAuthHeader(),
    }
  );

  if (response.status === 204) {
    return true;
  }
  return handleResponse(response);
};

/**
 * Resets a student's parent account password.
 * Endpoint: PATCH /api/classes/students/{studentId}/reset-password
 * @param {string} studentId - The ID of the student
 * @param {string} newPassword - The new password (optional, empty for default)
 * @returns {Promise<Object>} Response data
 */
export const resetStudentPassword = async (studentId, newPassword) => {
  const response = await fetch(
    `${API_URL}/classes/students/${studentId}/reset-password`,
    {
      method: "PATCH",
      headers: getAuthHeader(),
      body: JSON.stringify({ newPassword: newPassword || "" }),
    }
  );
  return handleResponse(response);
};

// #endregion
