// #region Configuration & Helpers

// Base API URL - Should be moved to environment variables in production
const BASE_URL = import.meta.env.VITE_API_URL || "https://localhost:7135";
const API_URL = `${BASE_URL}/api`;

/**
 * Helper function to construct authentication headers.
 * Retrieves the JWT token from localStorage.
 */
const getAuthHeader = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

// #endregion

// #region Dashboard API Methods

/**
 * Fetches overall dashboard statistics (e.g., total students, classes, schedules).
 * @returns {Promise<Object>} Dashboard statistics data
 * @throws {Error} If the request fails
 */
export const getDashboardStats = async () => {
  const response = await fetch(`${API_URL}/Statistics/dashboard`, {
    method: "GET",
    headers: getAuthHeader(),
  });

  if (!response.ok) {
    throw new Error("Failed to load dashboard data.");
  }
  return await response.json();
};

/**
 * Fetches detailed statistics for a specific class.
 * @param {string} classId - The ID of the class to fetch stats for
 * @returns {Promise<Object>} Class statistics data
 * @throws {Error} If the request fails
 */
export const getClassDashboardStats = async (classId) => {
  const response = await fetch(`${API_URL}/Statistics/class/${classId}`, {
    method: "GET",
    headers: getAuthHeader(),
  });

  if (!response.ok) {
    throw new Error("Failed to load class statistics.");
  }
  return await response.json();
};

// #endregion
