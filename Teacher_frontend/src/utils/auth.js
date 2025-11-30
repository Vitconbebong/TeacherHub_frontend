// Hàm giải mã JWT để lấy thông tin (không cần thư viện nặng)
export const parseJwt = (token) => {
  try {
    return JSON.parse(atob(token.split(".")[1]));
    // eslint-disable-next-line no-unused-vars
  } catch (e) {
    return null;
  }
};

// Hàm kiểm tra Token có hết hạn chưa
export const isTokenExpired = (token) => {
  if (!token) return true;

  const decoded = parseJwt(token);
  if (!decoded || !decoded.exp) return true;

  // Token.exp tính bằng giây, Date.now() tính bằng mili-giây
  const currentTime = Date.now() / 1000;

  // Nếu thời gian hiện tại > thời gian hết hạn -> True (Đã hết hạn)
  return currentTime > decoded.exp;
};

// Hàm Đăng xuất (Xóa token và chuyển hướng)
export const logout = () => {
  localStorage.removeItem("token");
  // Dùng window.location để reload lại trang cho sạch state
  window.location.href = "/login";
};
