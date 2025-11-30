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

// #region Profile API Methods

/**
 * Fetches the current user's profile information.
 * Endpoint: GET /api/Teachers/my-profile
 * @returns {Promise<Object>} The user profile data
 * @throws {Error} If the request fails
 */
export const getMyProfile = async () => {
  const response = await fetch(`${API_URL}/Teachers/my-profile`, {
    headers: getAuthHeader(),
  });

  if (!response.ok) {
    throw new Error("Failed to load profile.");
  }
  return await response.json();
};

/**
 * Updates the current user's profile information.
 * Endpoint: PUT /api/Teachers/my-profile
 * @param {Object} data - The updated profile data
 * @returns {Promise<boolean>} True if update was successful
 * @throws {Error} If the request fails
 */
export const updateMyProfile = async (data) => {
  const response = await fetch(`${API_URL}/Teachers/my-profile`, {
    method: "PUT",
    headers: getAuthHeader(),
    body: JSON.stringify(data),
  });

  // 204 No Content is a common success status for updates
  if (response.status === 204) return true;

  if (!response.ok) {
    throw new Error("Failed to update profile.");
  }
  return true;
};

/**
 * Changes the user's password.
 * Endpoint: POST /api/Teachers/change-password
 * @param {string} oldPassword - The current password
 * @param {string} newPassword - The new password
 * @returns {Promise<Object>} Response data from server
 * @throws {Error} If the request fails or passwords mismatch on server
 */
export const changePassword = async (oldPassword, newPassword) => {
  const response = await fetch(`${API_URL}/Teachers/change-password`, {
    method: "POST",
    headers: getAuthHeader(),
    body: JSON.stringify({ oldPassword, newPassword }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to change password.");
  }
  return data;
};

// #endregion
