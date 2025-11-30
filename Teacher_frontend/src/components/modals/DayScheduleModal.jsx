import { useState } from "react";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import { AttendanceModal } from "./AttendanceModal";
import {
  FiX,
  FiClock,
  FiMapPin,
  FiTrash2,
  FiCheckCircle,
  FiXCircle,
  FiAlertCircle,
  FiRepeat,
  FiClipboard,
  FiCalendar,
} from "react-icons/fi";
import { updateScheduleStatus } from "../../services/scheduleService";

export function DayScheduleModal({
  isOpen,
  onClose,
  date,
  schedules,
  onDelete,
  onRefresh,
  readOnly = false,
}) {
  // -----------------------------
  // State Management
  // -----------------------------
  const [processingId, setProcessingId] = useState(null);
  const [attendanceSchedule, setAttendanceSchedule] = useState(null);

  // -----------------------------
  // Handlers
  // -----------------------------

  // Xử lý hoàn thành buổi học
  const handleComplete = async (item) => {
    const isRecur = item.isRecurring || item.IsRecurring;
    if (
      !window.confirm(
        "Xác nhận buổi học đã hoàn thành?" +
          (isRecur ? "\n(Hệ thống sẽ tự tạo lịch cho tuần sau)" : "")
      )
    )
      return;

    const id = item.id || item.Id;
    setProcessingId(id);
    try {
      await updateScheduleStatus(id, "Completed");
      onRefresh();
      // Không đóng modal ngay để người dùng thấy trạng thái cập nhật
    } catch (err) {
      alert("Lỗi: " + err.message);
    } finally {
      setProcessingId(null);
    }
  };

  // Xử lý hủy buổi học
  const handleCancel = async (id) => {
    const reason = prompt("Nhập lý do hủy buổi học:");
    if (reason === null) return; // Người dùng ấn Cancel

    setProcessingId(id);
    try {
      await updateScheduleStatus(id, "Canceled", reason || "Không có lý do");
      onRefresh();
    } catch (err) {
      alert("Lỗi: " + err.message);
    } finally {
      setProcessingId(null);
    }
  };

  // Format ngày hiển thị
  const dateTitle = date
    ? date.toLocaleDateString("vi-VN", {
        weekday: "long",
        day: "numeric",
        month: "long",
      })
    : "";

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
            className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-zinc-800 overflow-hidden flex flex-col max-h-[85vh]"
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm z-10">
              <div>
                <h2 className="text-xl font-bold text-gray-800 dark:text-white capitalize flex items-center gap-2">
                  <span className="p-2 bg-purple-100 dark:bg-purple-900/30 text-purple-600 rounded-lg">
                    <FiCalendar />
                  </span>
                  {dateTitle}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 ml-11">
                  Tổng số:{" "}
                  <span className="font-semibold text-gray-800 dark:text-gray-200">
                    {schedules.length}
                  </span>{" "}
                  buổi học
                </p>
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
            <div className="flex-1 overflow-y-auto p-6 scroll-smooth custom-scrollbar bg-gray-50/50 dark:bg-black/10">
              {schedules.length > 0 ? (
                <div className="space-y-4">
                  {schedules.map((item) => {
                    const id = item.id || item.Id;
                    const start = new Date(item.startTime || item.StartTime);
                    const end = new Date(item.endTime || item.EndTime);
                    const status = item.status || item.Status || "Scheduled";
                    const reason = item.cancelReason || item.CancelReason;
                    const isRecur = item.isRecurring || item.IsRecurring;

                    const isCanceled = status === "Canceled";
                    const isCompleted = status === "Completed";
                    const isProcessing = processingId === id;

                    return (
                      <motion.div
                        key={id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`relative overflow-hidden rounded-2xl border transition-all shadow-sm ${
                          isCanceled
                            ? "bg-red-50/50 dark:bg-red-900/10 border-red-200 dark:border-red-900/30"
                            : isCompleted
                            ? "bg-green-50/50 dark:bg-green-900/10 border-green-200 dark:border-green-900/30"
                            : "bg-white dark:bg-zinc-800 border-gray-200 dark:border-zinc-700 hover:border-blue-300 dark:hover:border-blue-700"
                        }`}
                      >
                        {/* Status Strip */}
                        <div
                          className={`absolute left-0 top-0 bottom-0 w-1.5 ${
                            isCanceled
                              ? "bg-red-500"
                              : isCompleted
                              ? "bg-green-500"
                              : "bg-blue-500"
                          }`}
                        />

                        <div className="p-5 pl-7">
                          {/* Info Header */}
                          <div className="flex justify-between items-start gap-4 mb-3">
                            <div>
                              <h3
                                className={`font-bold text-lg ${
                                  isCanceled
                                    ? "text-red-700 dark:text-red-400 line-through decoration-2 decoration-red-500/50"
                                    : isCompleted
                                    ? "text-green-700 dark:text-green-400"
                                    : "text-gray-800 dark:text-white"
                                }`}
                              >
                                {item.title || item.Title}
                              </h3>

                              <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500 dark:text-gray-400 mt-2">
                                <span className="flex items-center gap-1.5 bg-gray-100 dark:bg-zinc-700/50 px-2 py-1 rounded-md">
                                  <FiClock className="text-blue-500" />
                                  {start.toLocaleTimeString("vi-VN", {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                  {" - "}
                                  {end.toLocaleTimeString("vi-VN", {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </span>
                                <span className="flex items-center gap-1.5 bg-gray-100 dark:bg-zinc-700/50 px-2 py-1 rounded-md">
                                  <FiMapPin className="text-orange-500" />
                                  {item.className || "Lớp học"}
                                </span>
                                {isRecur && (
                                  <span className="flex items-center gap-1 text-blue-500 bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded-md text-xs font-medium">
                                    <FiRepeat /> Hàng tuần
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Status Badge */}
                            <div className="shrink-0">
                              {isCanceled && (
                                <span className="px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-xs font-bold rounded-full border border-red-200 dark:border-red-800">
                                  ĐÃ HỦY
                                </span>
                              )}
                              {isCompleted && (
                                <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-bold rounded-full border border-green-200 dark:border-green-800">
                                  HOÀN THÀNH
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Cancel Reason */}
                          {isCanceled && reason && (
                            <div className="mb-4 p-3 bg-red-100/50 dark:bg-red-900/20 rounded-lg text-sm text-red-700 dark:text-red-400 flex gap-2 items-start border border-red-200 dark:border-red-800/30">
                              <FiAlertCircle className="mt-0.5 shrink-0" />
                              <span>
                                Lý do hủy: <strong>{reason}</strong>
                              </span>
                            </div>
                          )}

                          {/* Actions Grid */}
                          {!readOnly && !isCanceled && !isCompleted && (
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-gray-100 dark:border-zinc-700/50 mt-2">
                              {/* 1. Điểm danh */}
                              <button
                                onClick={() => setAttendanceSchedule(item)}
                                disabled={isProcessing}
                                className="flex flex-col sm:flex-row items-center justify-center gap-2 py-2 px-3 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:hover:bg-blue-900/40 font-medium text-xs sm:text-sm transition-colors"
                              >
                                <FiClipboard size={16} /> <span>Điểm danh</span>
                              </button>

                              {/* 2. Hoàn thành */}
                              <button
                                onClick={() => handleComplete(item)}
                                disabled={isProcessing}
                                className="flex flex-col sm:flex-row items-center justify-center gap-2 py-2 px-3 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 dark:bg-green-900/20 dark:text-green-400 dark:hover:bg-green-900/40 font-medium text-xs sm:text-sm transition-colors"
                              >
                                <FiCheckCircle size={16} />{" "}
                                <span>Hoàn thành</span>
                              </button>

                              {/* 3. Hủy */}
                              <button
                                onClick={() => handleCancel(id)}
                                disabled={isProcessing}
                                className="flex flex-col sm:flex-row items-center justify-center gap-2 py-2 px-3 rounded-lg bg-yellow-50 text-yellow-600 hover:bg-yellow-100 dark:bg-yellow-900/20 dark:text-yellow-400 dark:hover:bg-yellow-900/40 font-medium text-xs sm:text-sm transition-colors"
                              >
                                <FiXCircle size={16} /> <span>Hủy buổi</span>
                              </button>

                              {/* 4. Xóa */}
                              <button
                                onClick={() => onDelete(id)}
                                disabled={isProcessing}
                                className="flex flex-col sm:flex-row items-center justify-center gap-2 py-2 px-3 rounded-lg bg-gray-100 text-gray-600 hover:bg-red-100 hover:text-red-600 dark:bg-zinc-800 dark:text-gray-400 dark:hover:bg-red-900/20 dark:hover:text-red-400 font-medium text-xs sm:text-sm transition-colors"
                              >
                                <FiTrash2 size={16} /> <span>Xóa</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-48 text-gray-400 dark:text-gray-500">
                  <FiCalendar className="text-4xl mb-3 opacity-20" />
                  <p>Không có lịch dạy nào trong ngày này.</p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Nested Attendance Modal */}
          {attendanceSchedule && (
            <AttendanceModal
              isOpen={!!attendanceSchedule}
              onClose={() => setAttendanceSchedule(null)}
              schedule={attendanceSchedule}
              onSaved={() => {
                onRefresh();
                setAttendanceSchedule(null);
              }}
            />
          )}
        </div>
      )}
    </AnimatePresence>
  );
}
