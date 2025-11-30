// #region Configuration & Helpers

// Base API URL - Should be moved to environment variables in production
import { API_URL } from "../utils/config";

/**
 * Helper function to construct authentication headers.
 * Retrieves the JWT token from localStorage.
 */
const getAuthHeader = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

// #endregion

// #region Announcement API Methods

/**
 * Fetches the list of announcements relevant to the current user (My Announcements).
 * @returns {Promise<Array>} List of announcements
 * @throws {Error} If the request fails
 */
export const getMyAnnouncements = async () => {
  const response = await fetch(`${API_URL}/Announcements/my`, {
    method: "GET",
    headers: getAuthHeader(),
  });

  if (!response.ok) {
    throw new Error("Failed to load announcements.");
  }
  return await response.json();
};

/**
 * Creates a new announcement.
 * @param {Object} data - The announcement payload (title, content, scope, targetId)
 * @returns {Promise<Object>} The created announcement object
 * @throws {Error} If validation fails or server error occurs
 */
export const createAnnouncement = async (data) => {
  const response = await fetch(`${API_URL}/Announcements`, {
    method: "POST",
    headers: getAuthHeader(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.message || "Failed to create announcement.");
  }
  return await response.json();
};

/**
 * Deletes an announcement by its ID.
 * @param {string} id - The ID of the announcement to delete
 * @returns {Promise<boolean>} True if deletion was successful
 * @throws {Error} If the request fails
 */
export const deleteAnnouncement = async (id) => {
  const response = await fetch(`${API_URL}/Announcements/${id}`, {
    method: "DELETE",
    headers: getAuthHeader(),
  });

  if (response.status === 204) return true;

  if (!response.ok) {
    throw new Error("Failed to delete announcement.");
  }
  return true;
};

/**
 * Updates an existing announcement.
 * @param {string} id - The ID of the announcement to update
 * @param {Object} data - The updated data (title, content)
 * @returns {Promise<boolean>} True if update was successful
 * @throws {Error} If the request fails
 */
export const updateAnnouncement = async (id, data) => {
  const response = await fetch(`${API_URL}/Announcements/${id}`, {
    method: "PUT",
    headers: getAuthHeader(),
    body: JSON.stringify(data),
  });

  if (response.status === 204) return true;

  if (!response.ok) {
    throw new Error("Failed to update announcement.");
  }
  return true;
};

// #endregion
