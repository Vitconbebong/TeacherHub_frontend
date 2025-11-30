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

    // Global 401 Handling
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

// #region Class API Methods

/**
 * Fetches the list of all classrooms.
 * @returns {Promise<Array>} List of classrooms
 */
export const getClasses = async () => {
  const response = await fetch(`${API_URL}/ClassRooms`, {
    method: "GET",
    headers: getAuthHeader(),
  });
  return handleResponse(response);
};

/**
 * Creates a new classroom.
 * @param {Object} classData - The class data (e.g., { name: "Class A" })
 * @returns {Promise<Object>} The created class object
 */
export const createClass = async (classData) => {
  const response = await fetch(`${API_URL}/ClassRooms`, {
    method: "POST",
    headers: getAuthHeader(),
    body: JSON.stringify(classData),
  });
  return handleResponse(response);
};

/**
 * Deletes a classroom by ID.
 * @param {string} id - The ID of the classroom
 * @returns {Promise<boolean>} True if successful
 */
export const deleteClass = async (id) => {
  const response = await fetch(`${API_URL}/ClassRooms/${id}`, {
    method: "DELETE",
    headers: getAuthHeader(),
  });

  if (response.status === 204) return true;
  return handleResponse(response);
};

/**
 * Updates an existing classroom's information (e.g., Name).
 * @param {string} id - The ID of the classroom
 * @param {Object} classData - The updated data
 * @returns {Promise<boolean>} True if successful
 */
export const updateClass = async (id, classData) => {
  const response = await fetch(`${API_URL}/ClassRooms/${id}`, {
    method: "PUT",
    headers: getAuthHeader(),
    body: JSON.stringify(classData),
  });

  if (response.status === 204) return true;

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Failed to update class");
  }
  return true;
};

/**
 * Fetches details of a specific classroom by ID.
 * @param {string} id - The ID of the classroom
 * @returns {Promise<Object>} The classroom details
 */
export const getClassById = async (id) => {
  const response = await fetch(`${API_URL}/ClassRooms/${id}`, {
    method: "GET",
    headers: getAuthHeader(),
  });

  if (!response.ok) throw new Error("Failed to load class information");
  return await response.json();
};

// #endregion
