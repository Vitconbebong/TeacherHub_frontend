import { useState } from "react";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import {
  FiUser,
  FiLock,
  FiSun,
  FiMoon,
  FiMonitor,
  FiAlertCircle,
  FiCheckCircle,
} from "react-icons/fi";
import { Input } from "../components/ui/Input";
import { Button } from "../components/ui/Button";
import { useTheme } from "../hooks/useTheme";
import { useNavigate } from "react-router-dom";

const BACKEND_URL = import.meta.env.VITE_API_URL || "https://localhost:7135";

export default function LoginPage() {
  const navigate = useNavigate();
  const [theme, setTheme] = useTheme();

  // -----------------------------
  // State Management
  // -----------------------------
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [status, setStatus] = useState({
    isLoading: false,
    message: "",
    isSuccess: false,
  });

  // -----------------------------
  // Handlers
  // -----------------------------
  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
    // Clear message khi user bắt đầu gõ lại
    if (status.message) {
      setStatus((prev) => ({ ...prev, message: "" }));
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setStatus({ isLoading: true, message: "", isSuccess: false });

    try {
      const response = await fetch(`${BACKEND_URL}/api/Auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await response.json();

      if (response.ok) {
        setStatus({
          isLoading: false,
          message: "Đăng nhập thành công!",
          isSuccess: true,
        });
        localStorage.setItem("token", data.token);

        // Delay nhỏ để người dùng thấy thông báo thành công
        setTimeout(() => {
          navigate("/");
        }, 800);
      } else {
        setStatus({
          isLoading: false,
          message: data.message || "Tên đăng nhập hoặc mật khẩu không đúng.",
          isSuccess: false,
        });
      }
    } catch (error) {
      console.error("Login Error:", error);
      setStatus({
        isLoading: false,
        message: "Lỗi kết nối đến máy chủ. Vui lòng thử lại sau.",
        isSuccess: false,
      });
    }
  };

  // -----------------------------
  // Render
  // -----------------------------
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-zinc-950 transition-colors duration-500 p-4 relative overflow-hidden font-sans">
      {/* Background Animated Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-500/20 rounded-full blur-[100px] animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-purple-500/20 rounded-full blur-[100px] animate-pulse delay-1000" />

      {/* Theme Switcher */}
      <div className="absolute top-6 right-6 flex bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm p-1.5 rounded-full shadow-sm border border-gray-200 dark:border-zinc-800 z-50">
        {["light", "system", "dark"].map((t) => (
          <button
            key={t}
            onClick={() => setTheme(t)}
            className={`p-2 rounded-full transition-all duration-300 ${
              theme === t
                ? "bg-gray-100 dark:bg-zinc-700 text-blue-600 dark:text-blue-400 shadow-sm"
                : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            }`}
            title={`Chế độ ${t}`}
          >
            {t === "light" && <FiSun size={16} />}
            {t === "dark" && <FiMoon size={16} />}
            {t === "system" && <FiMonitor size={16} />}
          </button>
        ))}
      </div>

      {/* Login Card */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="w-full max-w-md bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/20 dark:border-zinc-800 relative z-10"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 mb-4">
            <FiLock size={24} />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2 tracking-tight">
            TeacherHub
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Hệ thống quản lý lớp học thêm hiệu quả
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-4">
            <div className="relative group">
              {/* Giữ icon ở vị trí tuyệt đối */}
              <FiUser className="absolute top-[42px] left-4 text-gray-400 z-10" />
              {/* Loại bỏ các class style đè lên, chỉ giữ paddingLeft để tránh icon */}
              <Input
                label="Tên đăng nhập"
                id="username"
                type="text"
                placeholder="Ví dụ: teacher_abc"
                value={formData.username}
                onChange={handleChange}
                required
                style={{ paddingLeft: "3rem" }}
              />
            </div>

            <div className="relative group">
              <FiLock className="absolute top-[42px] left-4 text-gray-400 z-10" />
              <Input
                label="Mật khẩu"
                id="password"
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                required
                style={{ paddingLeft: "3rem" }}
              />
            </div>
          </div>

          {/* Loại bỏ class style đè lên Button, giữ w-full để full chiều rộng */}
          <Button type="submit" isLoading={status.isLoading} className="w-full">
            Đăng nhập hệ thống
          </Button>
        </form>

        {/* Animated Message Notification */}
        <AnimatePresence mode="wait">
          {status.message && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: "auto", marginTop: 16 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              className={`rounded-xl p-4 flex items-start gap-3 text-sm ${
                status.isSuccess
                  ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 border border-green-100 dark:border-green-800"
                  : "bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 border border-red-100 dark:border-red-800"
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {status.isSuccess ? (
                  <FiCheckCircle size={18} />
                ) : (
                  <FiAlertCircle size={18} />
                )}
              </div>
              <p className="font-medium leading-tight">{status.message}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-8 text-center">
          <p className="text-xs text-gray-400">
            &copy; {new Date().getFullYear()} TeacherHub Platform. All rights
            reserved.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
