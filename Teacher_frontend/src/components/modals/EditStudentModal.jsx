import { useState, useEffect } from "react";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import {
  FiX,
  FiUser,
  FiCreditCard,
  FiCalendar,
  FiMail,
  FiInfo,
  FiUsers,
  FiEdit,
  FiSave,
  FiActivity,
} from "react-icons/fi";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";

export function EditStudentModal({ isOpen, onClose, onUpdate, student }) {
  // -----------------------------
  // State Management
  // -----------------------------
  const [formData, setFormData] = useState({
    studentFullName: "",
    studentCode: "",
    studentDateOfBirth: "",
    parentFullName: "",
    parentEmail: "",
    status: "Active",
  });
  const [isLoading, setIsLoading] = useState(false);

  // -----------------------------
  // Effects: Load Data
  // -----------------------------
  useEffect(() => {
    if (student && isOpen) {
      setFormData({
        studentFullName: student.studentFullName || "",
        studentCode: student.studentCode || "",
        studentDateOfBirth: student.studentDateOfBirth
          ? student.studentDateOfBirth.split("T")[0]
          : "",
        parentFullName: student.parentFullName || "",
        parentEmail: student.parentEmail || "",
        status: student.status || "Active",
      });
    }
  }, [student, isOpen]);

  // -----------------------------
  // Handlers
  // -----------------------------
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const dataToSend = {
        ...formData,
        studentDateOfBirth: formData.studentDateOfBirth || null,
        studentCode: formData.studentCode || null,
        parentEmail: formData.parentEmail || null,
      };

      await onUpdate(student.id, dataToSend);
      onClose();
    } catch (error) {
      console.error("Lỗi cập nhật:", error);
      alert("Có lỗi xảy ra khi cập nhật hồ sơ.");
    } finally {
      setIsLoading(false);
    }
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
            className="relative w-full max-w-4xl bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-zinc-800 overflow-hidden flex flex-col max-h-[90vh]"
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-900/30 text-orange-600 flex items-center justify-center text-xl">
                  <FiEdit />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                    Cập nhật Hồ sơ
                  </h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Chỉnh sửa thông tin học sinh và phụ huynh
                  </p>
                </div>
              </div>
              <motion.button
                onClick={onClose}
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-500 dark:text-gray-400 transition-colors"
              >
                <FiX size={24} />
              </motion.button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-6 scroll-smooth custom-scrollbar">
              <form
                id="editStudentForm"
                onSubmit={handleSubmit}
                className="grid grid-cols-1 lg:grid-cols-2 gap-8"
              >
                {/* --- CỘT 1: THÔNG TIN HỌC SINH --- */}
                <div className="space-y-5">
                  <div className="flex items-center gap-2 pb-2 border-b border-gray-100 dark:border-zinc-800">
                    <FiUser className="text-blue-500" />
                    <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Thông tin Học sinh
                    </h3>
                  </div>

                  <div className="relative group">
                    <FiUser className="absolute top-[42px] left-4 text-gray-400 z-10" />
                    <Input
                      id="studentFullName"
                      label="Họ và tên"
                      value={formData.studentFullName}
                      onChange={handleChange}
                      required
                      placeholder="Nhập họ tên học sinh"
                      style={{ paddingLeft: "3rem" }}
                    />
                  </div>

                  <div className="relative group">
                    <FiCreditCard className="absolute top-[42px] left-4 text-gray-400 z-10" />
                    <Input
                      id="studentCode"
                      label="Mã Học sinh"
                      value={formData.studentCode}
                      onChange={handleChange}
                      placeholder="VD: HS001"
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

                  <div className="relative group">
                    <FiActivity className="absolute top-[42px] left-4 text-gray-400 z-10" />
                    <label
                      htmlFor="status"
                      className="text-sm font-semibold text-gray-700 dark:text-gray-300 ml-1 mb-2 block"
                    >
                      Trạng thái học tập
                    </label>
                    <div className="relative">
                      <select
                        id="status"
                        value={formData.status}
                        onChange={handleChange}
                        className="w-full pl-12 pr-10 py-3 min-h-[46px] bg-white dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 rounded-xl outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all text-gray-900 dark:text-white appearance-none cursor-pointer"
                      >
                        <option value="Active">Đang theo học</option>
                        <option value="Inactive">Đã nghỉ / Bảo lưu</option>
                      </select>
                      <div className="absolute top-1/2 -translate-y-1/2 right-4 pointer-events-none text-gray-400">
                        ▼
                      </div>
                    </div>
                  </div>
                </div>

                {/* --- CỘT 2: THÔNG TIN PHỤ HUYNH --- */}
                <div className="space-y-5">
                  <div className="flex items-center gap-2 pb-2 border-b border-gray-100 dark:border-zinc-800">
                    <FiUsers className="text-green-500" />
                    <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                      Thông tin Phụ huynh
                    </h3>
                  </div>

                  <div className="relative group">
                    <FiUser className="absolute top-[42px] left-4 text-gray-400 z-10" />
                    <Input
                      id="parentFullName"
                      label="Họ tên Phụ huynh"
                      value={formData.parentFullName}
                      onChange={handleChange}
                      required
                      placeholder="Nhập tên cha/mẹ"
                      style={{ paddingLeft: "3rem" }}
                    />
                  </div>

                  <div className="relative group">
                    <FiMail className="absolute top-[42px] left-4 text-gray-400 z-10" />
                    <Input
                      id="parentEmail"
                      label="Email liên hệ"
                      type="email"
                      value={formData.parentEmail}
                      onChange={handleChange}
                      placeholder="example@email.com"
                      style={{ paddingLeft: "3rem" }}
                    />
                  </div>

                  <div className="p-4 bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800 rounded-xl mt-4">
                    <div className="flex items-start gap-3">
                      <FiInfo className="text-blue-500 mt-0.5 shrink-0 text-lg" />
                      <p className="text-xs text-blue-700 dark:text-blue-300 leading-relaxed">
                        <strong>Lưu ý:</strong> Tên đăng nhập (Số điện thoại) là
                        định danh duy nhất và không thể thay đổi tại đây. Để đổi
                        SĐT hoặc đặt lại mật khẩu, vui lòng sử dụng chức năng
                        "Quản lý Tài khoản".
                      </p>
                    </div>
                  </div>
                </div>
              </form>
            </div>

            {/* Footer */}
            <div className="p-5 border-t border-gray-100 dark:border-zinc-800 flex justify-end gap-3 bg-white dark:bg-zinc-900/50">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl text-gray-600 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
              >
                Hủy bỏ
              </button>
              <div className="w-40">
                <Button
                  type="submit"
                  form="editStudentForm"
                  isLoading={isLoading}
                >
                  <FiSave className="mr-2" /> Lưu Thay Đổi
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
