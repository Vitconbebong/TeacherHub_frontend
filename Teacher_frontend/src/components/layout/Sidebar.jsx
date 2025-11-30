import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import {
  FiHome,
  FiUsers,
  FiCalendar,
  FiMessageSquare,
  FiLogOut,
  FiLayers,
  FiBell,
  FiAward,
} from "react-icons/fi";

export function Sidebar() {
  const navigate = useNavigate();

  // -----------------------------
  // State: User Role
  // -----------------------------
  const [userRole] = useState(() => {
    const token = localStorage.getItem("token");
    if (!token) return "Student";
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return payload.role || "Student";
    } catch {
      return "Student";
    }
  });

  // -----------------------------
  // Handlers
  // -----------------------------
  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  // -----------------------------
  // Menu Configuration
  // -----------------------------
  const teacherMenu = [
    { path: "/", icon: <FiHome />, label: "Tổng quan" },
    { path: "/classes", icon: <FiLayers />, label: "Lớp học" },
    { path: "/students", icon: <FiUsers />, label: "Học sinh" },
    { path: "/schedule", icon: <FiCalendar />, label: "Lịch dạy" },
    { path: "/announcements", icon: <FiBell />, label: "Thông báo" },
    { path: "/chat", icon: <FiMessageSquare />, label: "Tin nhắn" },
  ];

  const studentMenu = [
    { path: "/", icon: <FiHome />, label: "Tổng quan" },
    { path: "/my-scores", icon: <FiAward />, label: "Kết quả học tập" },
    { path: "/schedule", icon: <FiCalendar />, label: "Lịch học" },
    { path: "/chat", icon: <FiMessageSquare />, label: "Nhắn tin GV" },
  ];

  const menuItems =
    userRole === "Teacher" || userRole === "Admin" ? teacherMenu : studentMenu;

  // Animation variants (Stagger effect)
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -10 },
    visible: { opacity: 1, x: 0 },
  };

  // -----------------------------
  // Render
  // -----------------------------
  return (
    <motion.div
      // Added 'shrink-0' to prevent flex shrinking
      className="w-full md:w-64 h-full bg-white dark:bg-zinc-900 border-r border-gray-200 dark:border-zinc-800 flex flex-col transition-colors duration-300 shrink-0"
      // Force x to 0 to prevent layout shift bugs on PC
      initial={{ opacity: 0, x: 0 }}
      animate={{ opacity: 1, x: 0 }}
    >
      {/* --- LOGO SECTION --- */}
      <div className="p-6 flex items-center gap-3 shrink-0">
        <motion.div
          whileHover={{ rotate: 10, scale: 1.1 }}
          className="w-10 h-10 bg-gradient-to-tr from-blue-500 to-blue-600 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/30"
        >
          T
        </motion.div>
        <span className="text-xl font-bold text-gray-800 dark:text-white tracking-tight">
          TeacherHub
        </span>
      </div>

      {/* --- MENU SECTION --- */}
      <motion.nav
        className="flex-1 px-4 py-2 space-y-1 overflow-y-auto custom-scrollbar"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {menuItems.map((item) => (
          <motion.div key={item.path} variants={itemVariants}>
            <NavLink
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group font-medium text-sm ${
                  isActive
                    ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 shadow-sm border border-blue-100 dark:border-blue-800"
                    : "text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-zinc-800 hover:text-gray-900 dark:hover:text-white"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <motion.span
                    className={`text-lg ${
                      isActive
                        ? "text-blue-600 dark:text-blue-400"
                        : "text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300 transition-colors"
                    }`}
                    whileHover={{ scale: 1.2 }}
                  >
                    {item.icon}
                  </motion.span>
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.div
                      layoutId="active-pill"
                      className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400"
                      transition={{
                        type: "spring",
                        stiffness: 300,
                        damping: 30,
                      }}
                    />
                  )}
                </>
              )}
            </NavLink>
          </motion.div>
        ))}
      </motion.nav>

      {/* --- FOOTER / USER PROFILE --- */}
      <div className="p-4 border-t border-gray-100 dark:border-zinc-800 shrink-0">
        <motion.div
          onClick={() => navigate("/profile")}
          className="flex items-center gap-3 p-3 rounded-xl cursor-pointer hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors group"
          whileTap={{ scale: 0.98 }}
        >
          <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-zinc-700 text-gray-600 dark:text-gray-300 flex items-center justify-center font-bold border border-white dark:border-zinc-600 shadow-sm group-hover:border-blue-200 dark:group-hover:border-blue-900 transition-colors">
            {userRole === "Teacher" ? "T" : "S"}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-bold text-gray-700 dark:text-gray-200 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              Tài khoản
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-500 truncate">
              {userRole === "Teacher" ? "Giáo viên" : "Học sinh/PH"}
            </p>
          </div>
        </motion.div>

        <motion.button
          onClick={handleLogout}
          className="flex items-center justify-center gap-2 w-full mt-3 px-4 py-2.5 text-red-500 bg-red-50 dark:bg-red-900/10 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg text-sm font-medium transition-colors"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.95 }}
        >
          <FiLogOut /> <span>Đăng xuất</span>
        </motion.button>
      </div>
    </motion.div>
  );
}
