import {
  HubConnectionBuilder,
  LogLevel,
  HttpTransportType,
} from "@microsoft/signalr";

// #region Configuration & Helpers

// Base API URL - Should be moved to environment variables in production
const BASE_URL = import.meta.env.VITE_API_URL || "https://localhost:7135";
const API_URL = `${BASE_URL}/api`;
const HUB_URL = `${BASE_URL}/chathub`;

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

// #endregion

// #region HTTP API Methods

/**
 * Fetches the list of contacts (users) for the current user.
 * @returns {Promise<Array>} List of contacts
 * @throws {Error} If the request fails
 */
export const getContacts = async () => {
  const response = await fetch(`${API_URL}/Chat/contacts`, {
    method: "GET",
    headers: getAuthHeader(),
  });

  if (!response.ok) {
    throw new Error("Failed to load contacts.");
  }
  return await response.json();
};

/**
 * Fetches the chat history between the current user and a target user.
 * @param {string} targetUserId - The ID of the user to fetch history with
 * @returns {Promise<Array>} List of messages
 * @throws {Error} If the request fails
 */
export const getChatHistory = async (targetUserId) => {
  const response = await fetch(`${API_URL}/Chat/history/${targetUserId}`, {
    method: "GET",
    headers: getAuthHeader(),
  });

  if (!response.ok) {
    throw new Error("Failed to load chat history.");
  }
  return await response.json();
};

/**
 * Uploads an image file for use in chat.
 * @param {File} file - The image file object
 * @returns {Promise<Object>} An object containing the uploaded file's URL ({ url: "..." })
 * @throws {Error} If the upload fails
 */
export const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_URL}/Chat/upload`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
      // Note: Do NOT set Content-Type to application/json for FormData.
      // The browser automatically sets it to multipart/form-data with the correct boundary.
    },
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Failed to upload image.");
  }
  return await response.json();
};

// #endregion

// #region SignalR Methods

/**
 * Initializes and builds a SignalR Hub connection.
 * Note: This does not start the connection; call .start() on the returned instance.
 * @returns {HubConnection} The configured SignalR connection instance
 */
export const createSignalRConnection = () => {
  const token = localStorage.getItem("token");

  const connection = new HubConnectionBuilder()
    .withUrl(HUB_URL, {
      accessTokenFactory: () => token,
      skipNegotiation: true,
      transport: HttpTransportType.WebSockets,
    })
    .withAutomaticReconnect() // Automatically attempt to reconnect if connection is lost
    .configureLogging(LogLevel.Information)
    .build();

  return connection;
};

// #endregion
