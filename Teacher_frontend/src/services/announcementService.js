// --- SỬA ĐOẠN NÀY: Định nghĩa URL trực tiếp, không import từ file config không tồn tại ---
const BASE_URL = import.meta.env.VITE_API_URL || "https://localhost:7135";
const API_URL = `${BASE_URL}/api`;
// ---------------------------------------------------------------------------------------

const getAuthHeader = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

// 1. Lấy danh sách thông báo (Của tôi)
export const getMyAnnouncements = async () => {
  const response = await fetch(`${API_URL}/Announcements/my`, {
    method: "GET",
    headers: getAuthHeader(),
  });
  if (!response.ok) throw new Error("Lỗi tải thông báo");
  return await response.json();
};

// 2. Tạo thông báo mới
export const createAnnouncement = async (data) => {
  const response = await fetch(`${API_URL}/Announcements`, {
    method: "POST",
    headers: getAuthHeader(),
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.message || "Lỗi tạo thông báo");
  }
  return await response.json();
};

// 3. Xóa thông báo
export const deleteAnnouncement = async (id) => {
  const response = await fetch(`${API_URL}/Announcements/${id}`, {
    method: "DELETE",
    headers: getAuthHeader(),
  });
  if (response.status === 204) return true;
  if (!response.ok) throw new Error("Lỗi xóa thông báo");
  return true;
};

// 4. Sửa thông báo
export const updateAnnouncement = async (id, data) => {
  const response = await fetch(`${API_URL}/Announcements/${id}`, {
    method: "PUT",
    headers: getAuthHeader(),
    body: JSON.stringify(data),
  });
  if (response.status === 204) return true;
  if (!response.ok) throw new Error("Lỗi sửa thông báo");
  return true;
};
