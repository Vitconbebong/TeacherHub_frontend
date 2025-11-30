import { useState } from "react";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import {
  FiX,
  FiUser,
  FiLock,
  FiCreditCard,
  FiCalendar,
  FiUserPlus,
  FiUsers,
  FiShield,
} from "react-icons/fi";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";

export function AddStudentModal({ isOpen, onClose, onAdd }) {
  // -----------------------------
  // State Management
  // -----------------------------
  const [formData, setFormData] = useState({
    studentFullName: "",
    studentCode: "",
    studentDateOfBirth: "",
    parentFullName: "",
    parentUsername: "",
    parentPassword: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  // -----------------------------
  // Handlers
  // -----------------------------
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    // Giả lập delay mạng (hoặc gọi API thật ở đây)
    setTimeout(() => {
      onAdd(formData);
      setIsLoading(false);
      onClose();

      // Reset form sau khi đóng
      setFormData({
        studentFullName: "",
        studentCode: "",
        studentDateOfBirth: "",
        parentFullName: "",
        parentUsername: "",
        parentPassword: "",
      });
    }, 1000);
  };

  // -----------------------------
  // Render
  // -----------------------------
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Modal Container */}
          <motion.div
            key="modal"
            className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-zinc-800 overflow-hidden flex flex-col max-h-[90vh]"
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm z-10">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                <span className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-lg">
                  <FiUserPlus />
                </span>
                Thêm Học sinh mới
              </h2>
              <motion.button
                onClick={onClose}
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-500 dark:text-gray-400 transition-colors"
              >
                <FiX size={20} />
              </motion.button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-6 scroll-smooth custom-scrollbar">
              <form
                id="addStudentForm"
                onSubmit={handleSubmit}
                className="grid grid-cols-1 md:grid-cols-2 gap-8"
              >
                {/* Cột 1: Thông tin Học sinh */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-gray-100 dark:border-zinc-800 mb-4">
                    <FiUsers className="text-primary" />
                    <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Thông tin Học sinh
                    </h3>
                  </div>

                  <div className="relative group">
                    <FiUser className="absolute top-[42px] left-4 text-gray-400 z-10" />
                    <Input
                      id="studentFullName"
                      label="Họ và tên HS"
                      placeholder="Ví dụ: Nguyễn Văn A"
                      value={formData.studentFullName}
                      onChange={handleChange}
                      required
                      style={{ paddingLeft: "3rem" }}
                    />
                  </div>

                  <div className="relative group">
                    <FiCreditCard className="absolute top-[42px] left-4 text-gray-400 z-10" />
                    <Input
                      id="studentCode"
                      label="Mã Học sinh (Tùy chọn)"
                      placeholder="Ví dụ: HS001"
                      value={formData.studentCode}
                      onChange={handleChange}
                      style={{ paddingLeft: "3rem" }}
                    />
                  </div>

                  <div className="relative group">
                    <FiCalendar className="absolute top-[42px] left-4 text-gray-400 z-10" />
                    <Input
                      id="studentDateOfBirth"
                      label="Ngày sinh"
                      type="date"
                      value={formData.studentDateOfBirth}
                      onChange={handleChange}
                      style={{ paddingLeft: "3rem" }}
                    />
                  </div>
                </div>

                {/* Cột 2: Thông tin Phụ huynh */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-gray-100 dark:border-zinc-800 mb-4">
                    <FiShield className="text-green-600" />
                    <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Tài khoản Phụ huynh
                    </h3>
                  </div>

                  <div className="relative group">
                    <FiUser className="absolute top-[42px] left-4 text-gray-400 z-10" />
                    <Input
                      id="parentFullName"
                      label="Họ tên Phụ huynh"
                      placeholder="Họ tên cha/mẹ"
                      value={formData.parentFullName}
                      onChange={handleChange}
                      required
                      style={{ paddingLeft: "3rem" }}
                    />
                  </div>

                  <div className="relative group">
                    <FiUser className="absolute top-[42px] left-4 text-gray-400 z-10" />
                    <Input
                      id="parentUsername"
                      label="Tên đăng nhập (SĐT)"
                      placeholder="09xxxx (Dùng để login)"
                      value={formData.parentUsername}
                      onChange={handleChange}
                      required
                      style={{ paddingLeft: "3rem" }}
                    />
                  </div>

                  <div className="relative group">
                    <FiLock className="absolute top-[42px] left-4 text-gray-400 z-10" />
                    <Input
                      id="parentPassword"
                      label="Mật khẩu khởi tạo"
                      type="password"
                      placeholder="••••••"
                      value={formData.parentPassword}
                      onChange={handleChange}
                      required
                      style={{ paddingLeft: "3rem" }}
                    />
                  </div>
                </div>
              </form>
            </div>

            {/* Footer */}
            <div className="p-5 border-t border-gray-100 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900/50 flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl text-gray-600 dark:text-gray-300 font-medium hover:bg-gray-200 dark:hover:bg-zinc-800 transition-colors"
              >
                Hủy bỏ
              </button>
              <div className="w-40">
                <Button
                  type="submit"
                  form="addStudentForm"
                  isLoading={isLoading}
                >
                  Lưu Hồ Sơ
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
