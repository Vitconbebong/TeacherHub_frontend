/* eslint-disable no-unused-vars */
import { useState, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { useTheme } from "../../hooks/useTheme";
import { FiSun, FiMoon, FiMenu, FiX, FiLogOut } from "react-icons/fi";
import { isTokenExpired, logout } from "../../utils/auth";
import { motion, AnimatePresence } from "framer-motion";

export default function MainLayout() {
  const [theme, setTheme] = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  // -----------------------------
  // Helper Functions
  // -----------------------------
  const parseJwt = (token) => {
    try {
      const base64Url = token.split(".")[1];
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join("")
      );
      return JSON.parse(jsonPayload);
    } catch {
      return null;
    }
  };

  // -----------------------------
  // State & Effects
  // -----------------------------
  // Lấy tên người dùng
  const [userName] = useState(() => {
    const token = localStorage.getItem("token");
    if (!token || isTokenExpired(token)) {
      logout();
      return "";
    }
    const payload = parseJwt(token);
    return (
      payload?.FullName || payload?.unique_name || payload?.name || "Người dùng"
    );
  });

  // Tự động đóng mobile menu khi chuyển trang
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  // Kiểm tra token định kỳ (1 phút/lần)
  useEffect(() => {
    const interval = setInterval(() => {
      const token = localStorage.getItem("token");
      if (isTokenExpired(token)) {
        alert("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
        logout();
      }
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  // -----------------------------
  // Render
  // -----------------------------
  return (
    <div className="flex h-screen bg-gray-50 dark:bg-zinc-950 transition-colors duration-300 overflow-hidden font-sans">
      {/* --- DESKTOP SIDEBAR (Ẩn trên mobile) --- */}
      <div className="hidden md:block h-full shadow-xl z-20">
        <Sidebar />
      </div>

      {/* --- MOBILE SIDEBAR (Drawer) --- */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
            />
            {/* Sliding Sidebar */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed inset-y-0 left-0 w-3/4 max-w-xs bg-white dark:bg-zinc-900 shadow-2xl z-50 md:hidden overflow-hidden"
            >
              <div className="flex justify-end p-4">
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-full"
                >
                  <FiX size={24} />
                </button>
              </div>
              <div className="h-full overflow-y-auto pb-20">
                <Sidebar />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* --- MAIN CONTENT AREA --- */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Header */}
        <motion.header
          className="h-16 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-gray-200 dark:border-zinc-800 flex items-center justify-between px-4 md:px-8 shadow-sm z-10 sticky top-0"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex items-center gap-3">
            {/* Toggle Menu Button (Mobile Only) */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-2 -ml-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <FiMenu size={24} />
            </button>

            <h2 className="text-base md:text-lg font-semibold text-gray-800 dark:text-white truncate max-w-[200px] md:max-w-none">
              Xin chào,{" "}
              <span className="text-blue-600 dark:text-blue-400">
                {userName}
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="p-2.5 rounded-xl bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-zinc-700 transition-colors border border-transparent dark:border-zinc-700"
              title="Đổi giao diện Sáng/Tối"
            >
              {theme === "dark" ? <FiSun size={20} /> : <FiMoon size={20} />}
            </motion.button>
          </div>
        </motion.header>

        {/* Content Scroll Area */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-4 md:p-6 scroll-smooth bg-gray-50 dark:bg-zinc-950">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
