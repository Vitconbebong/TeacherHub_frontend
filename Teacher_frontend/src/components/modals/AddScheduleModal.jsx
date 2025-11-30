import { useState, useEffect } from "react";
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from "framer-motion";
import {
  FiX,
  FiCalendar,
  FiClock,
  FiType,
  FiLayers,
  FiRepeat,
  FiCheck,
} from "react-icons/fi";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import { getClasses } from "../../services/classService";

export function AddScheduleModal({ isOpen, onClose, onAdd }) {
  // -----------------------------
  // State Management
  // -----------------------------
  const [classes, setClasses] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    date: "",
    startTime: "",
    endTime: "",
    targetClassId: "",
    isRecurring: false,
  });

  // -----------------------------
  // Effects
  // -----------------------------
  // Load danh sách lớp khi mở modal
  useEffect(() => {
    if (!isOpen) return;

    const loadClasses = async () => {
      try {
        const data = await getClasses();
        setClasses(data);
        // Tự động chọn lớp đầu tiên nếu chưa chọn
        if (data.length > 0) {
          setFormData((prev) => ({ ...prev, targetClassId: data[0].id }));
        }
      } catch (err) {
        console.error("Lỗi tải danh sách lớp:", err);
      }
    };

    loadClasses();
  }, [isOpen]);

  // -----------------------------
  // Handlers
  // -----------------------------
  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.id]: e.target.value });

  const handleCheckbox = () =>
    setFormData({ ...formData, isRecurring: !formData.isRecurring });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await onAdd({
        title: formData.title,
        content: formData.content || "Lịch học",
        startTime: `${formData.date}T${formData.startTime}:00`,
        endTime: `${formData.date}T${formData.endTime}:00`,
        targets: [{ type: "ClassRoom", targetId: formData.targetClassId }],
        isRecurring: formData.isRecurring,
      });
      onClose();
    } catch (error) {
      console.error("Lỗi thêm lịch:", error);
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
            className="relative w-full max-w-lg bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-zinc-800 overflow-hidden flex flex-col max-h-[90vh]"
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm z-10">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                <span className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-lg">
                  <FiCalendar />
                </span>
                Xếp Lịch Học Mới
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

            {/* Scrollable Form Content */}
            <div className="flex-1 overflow-y-auto p-6 scroll-smooth custom-scrollbar">
              <form
                id="add-schedule-form"
                onSubmit={handleSubmit}
                className="space-y-5"
              >
                {/* 1. Select Class */}
                <div className="relative group">
                  <FiLayers className="absolute top-[42px] left-4 text-gray-400 z-10" />
                  <label
                    htmlFor="targetClassId"
                    className="text-sm font-semibold text-gray-700 dark:text-gray-300 ml-1 mb-2 block"
                  >
                    Áp dụng cho Lớp
                  </label>
                  <div className="relative">
                    <select
                      id="targetClassId"
                      value={formData.targetClassId}
                      onChange={handleChange}
                      className="w-full pl-12 pr-10 py-3 min-h-[46px] bg-white dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 text-gray-900 dark:text-white rounded-xl outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all appearance-none cursor-pointer"
                    >
                      {classes.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    {/* Custom Arrow Icon */}
                    <div className="absolute top-1/2 -translate-y-1/2 right-4 pointer-events-none text-gray-400">
                      ▼
                    </div>
                  </div>
                </div>

                {/* 2. Title */}
                <div className="relative">
                  <FiType className="absolute top-[42px] left-4 text-gray-400 z-10" />
                  <Input
                    id="title"
                    label="Tiêu đề buổi học"
                    placeholder="VD: Học bù Toán Hình"
                    required
                    value={formData.title}
                    onChange={handleChange}
                    style={{ paddingLeft: "3rem" }} // Override padding cho icon
                  />
                </div>

                {/* 3. Date */}
                <div className="relative">
                  <FiCalendar className="absolute top-[42px] left-4 text-gray-400 z-10" />
                  <Input
                    id="date"
                    label="Ngày học"
                    type="date"
                    required
                    value={formData.date}
                    onChange={handleChange}
                    style={{ paddingLeft: "3rem" }}
                  />
                </div>

                {/* 4. Time Range */}
                <div className="grid grid-cols-2 gap-4">
                  {["startTime", "endTime"].map((id, i) => (
                    <div key={id} className="relative">
                      <FiClock className="absolute top-[42px] left-4 text-gray-400 z-10" />
                      <Input
                        id={id}
                        label={i === 0 ? "Bắt đầu" : "Kết thúc"}
                        type="time"
                        required
                        value={formData[id]}
                        onChange={handleChange}
                        style={{ paddingLeft: "3rem" }}
                      />
                    </div>
                  ))}
                </div>

                {/* 5. Recurring Checkbox */}
                <motion.div
                  onClick={handleCheckbox}
                  whileHover={{
                    scale: 1.01,
                    backgroundColor: "rgba(59, 130, 246, 0.05)",
                  }}
                  whileTap={{ scale: 0.98 }}
                  className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all ${
                    formData.isRecurring
                      ? "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800"
                      : "bg-gray-50 dark:bg-zinc-800/50 border-gray-200 dark:border-zinc-700"
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-md flex items-center justify-center border transition-all ${
                      formData.isRecurring
                        ? "bg-blue-500 border-blue-500 shadow-sm shadow-blue-500/30"
                        : "bg-white dark:bg-zinc-800 border-gray-400 dark:border-zinc-600"
                    }`}
                  >
                    <AnimatePresence>
                      {formData.isRecurring && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                        >
                          <FiCheck
                            className="text-white text-sm"
                            strokeWidth={3}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                      Lặp lại hàng tuần
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      Hệ thống sẽ tự động tạo lịch cho tuần sau khi buổi học này
                      hoàn thành.
                    </p>
                  </div>
                </motion.div>
              </form>
            </div>

            {/* Footer Actions */}
            <div className="p-5 border-t border-gray-100 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900/50 flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl text-gray-600 dark:text-gray-300 font-medium hover:bg-gray-200 dark:hover:bg-zinc-800 transition-colors"
              >
                Hủy bỏ
              </button>
              <div className="w-32">
                <Button
                  type="submit"
                  form="add-schedule-form"
                  isLoading={isLoading}
                >
                  Lưu Lịch
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
