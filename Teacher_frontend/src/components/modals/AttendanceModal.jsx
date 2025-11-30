import { useState, useEffect, useMemo } from "react";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import {
  FiX,
  FiUserCheck,
  FiUserX,
  FiSave,
  FiFileText,
  FiClipboard,
  FiUsers,
} from "react-icons/fi";
import { Button } from "../ui/Button";
import { getStudentsByClassId } from "../../services/studentService";
import { saveAttendance } from "../../services/scheduleService";

export function AttendanceModal({ isOpen, onClose, schedule, onSaved }) {
  // -----------------------------
  // State Management
  // -----------------------------
  const [students, setStudents] = useState([]);
  const [attendanceMap, setAttendanceMap] = useState({});
  const [lessonLog, setLessonLog] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // -----------------------------
  // Effects: Load Data
  // -----------------------------
  useEffect(() => {
    if (isOpen && schedule) {
      setLessonLog(schedule.lessonLog || "");

      const loadStudents = async () => {
        // Tìm ClassId từ Targets
        const targets = schedule.targets || schedule.Targets || [];
        const classTarget = targets.find(
          (t) => (t.type || t.Type) === "ClassRoom"
        );
        const classId = classTarget?.targetId || classTarget?.TargetId;

        if (classId) {
          try {
            const studentList = await getStudentsByClassId(classId);
            setStudents(studentList);

            // Map dữ liệu điểm danh cũ (nếu có) hoặc tạo mới (mặc định Có mặt)
            const initialMap = {};
            const existingRecords =
              schedule.attendance || schedule.Attendance || [];

            studentList.forEach((s) => {
              const record = existingRecords.find((r) => r.studentId === s.id);
              initialMap[s.id] = record
                ? { ...record }
                : { isPresent: true, note: "" };
            });
            setAttendanceMap(initialMap);
          } catch (err) {
            console.error("Lỗi tải danh sách học sinh:", err);
          }
        }
      };
      loadStudents();
    }
  }, [isOpen, schedule]);

  // -----------------------------
  // Handlers
  // -----------------------------
  const toggleAttendance = (studentId) => {
    setAttendanceMap((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        isPresent: !prev[studentId].isPresent,
      },
    }));
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      // Chuyển map thành mảng để gửi API
      const attendanceList = Object.keys(attendanceMap).map((sid) => ({
        studentId: sid,
        isPresent: attendanceMap[sid].isPresent,
        note: attendanceMap[sid].note,
      }));

      await saveAttendance(schedule.id || schedule.Id, {
        lessonLog: lessonLog,
        attendance: attendanceList,
      });

      onSaved(); // Callback reload dữ liệu ngoài dashboard
      onClose();
    } catch (err) {
      alert("Lỗi lưu điểm danh: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Tính toán thống kê
  const stats = useMemo(() => {
    const total = students.length;
    const presentCount = Object.values(attendanceMap).filter(
      (x) => x.isPresent
    ).length;
    return { total, presentCount, absentCount: total - presentCount };
  }, [students, attendanceMap]);

  // -----------------------------
  // Render
  // -----------------------------
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6">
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
            className="relative w-full max-w-5xl bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-zinc-800 overflow-hidden flex flex-col max-h-[90vh]"
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm z-10">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center text-xl shadow-sm">
                  <FiClipboard />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                    Điểm danh & Nhật ký
                  </h2>
                  <div className="flex items-center gap-3 text-sm mt-0.5">
                    <span className="text-gray-500 dark:text-gray-400 font-medium">
                      {schedule?.title}
                    </span>
                    <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-zinc-700" />
                    <span className="flex items-center gap-1.5 bg-blue-50 dark:bg-blue-900/20 px-2 py-0.5 rounded text-blue-700 dark:text-blue-300 font-bold text-xs">
                      <FiUsers className="mb-0.5" />
                      {stats.presentCount}/{stats.total} Có mặt
                    </span>
                  </div>
                </div>
              </div>

              <motion.button
                onClick={onClose}
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-500 dark:text-gray-400 transition-colors"
              >
                <FiX size={20} />
              </motion.button>
            </div>

            {/* Main Content (Split Layout) */}
            <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
              {/* LEFT: Student List */}
              <div className="flex-1 border-r border-gray-100 dark:border-zinc-800 flex flex-col min-h-0">
                <div className="p-3 bg-gray-50 dark:bg-zinc-800/30 border-b border-gray-100 dark:border-zinc-800 text-xs font-bold text-gray-500 uppercase tracking-wider flex justify-between items-center sticky top-0 z-10">
                  <span>Danh sách lớp ({students.length})</span>
                  <span className="text-red-500">
                    {stats.absentCount > 0 ? `${stats.absentCount} vắng` : ""}
                  </span>
                </div>

                <div className="overflow-y-auto flex-1 p-2 space-y-1 custom-scrollbar">
                  {students.map((s) => {
                    const status = attendanceMap[s.id] || { isPresent: true };
                    return (
                      <motion.div
                        key={s.id}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className={`group p-3 rounded-xl flex items-center justify-between border transition-all cursor-pointer ${
                          status.isPresent
                            ? "bg-white dark:bg-zinc-900 border-transparent hover:border-gray-200 dark:hover:border-zinc-700"
                            : "bg-red-50 dark:bg-red-900/10 border-red-100 dark:border-red-900/30"
                        }`}
                        onClick={() => toggleAttendance(s.id)}
                      >
                        <div className="flex items-center gap-3">
                          {/* Avatar */}
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shadow-sm transition-colors ${
                              status.isPresent
                                ? "bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-300"
                                : "bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-300"
                            }`}
                          >
                            {s.studentFullName.charAt(0)}
                          </div>
                          <div>
                            <p
                              className={`font-semibold text-sm ${
                                status.isPresent
                                  ? "text-gray-800 dark:text-gray-200"
                                  : "text-red-700 dark:text-red-400"
                              }`}
                            >
                              {s.studentFullName}
                            </p>
                            <p className="text-xs text-gray-400 font-mono">
                              {s.studentCode || "N/A"}
                            </p>
                          </div>
                        </div>

                        {/* Toggle Button */}
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm ${
                            status.isPresent
                              ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 ring-1 ring-green-500/20"
                              : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 ring-1 ring-red-500/20"
                          }`}
                        >
                          {status.isPresent ? (
                            <>
                              <FiUserCheck size={14} /> CÓ MẶT
                            </>
                          ) : (
                            <>
                              <FiUserX size={14} /> VẮNG
                            </>
                          )}
                        </motion.button>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* RIGHT: Lesson Log */}
              <div className="w-full md:w-[40%] bg-gray-50/50 dark:bg-black/20 flex flex-col min-h-[300px] md:min-h-0">
                <div className="p-4 border-b border-gray-100 dark:border-zinc-800">
                  <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                    <FiFileText className="text-primary" /> Nhật ký buổi học
                  </h3>
                </div>
                <div className="flex-1 p-4">
                  <textarea
                    className="w-full h-full p-4 rounded-xl bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary resize-none text-sm text-gray-800 dark:text-white placeholder-gray-400 transition-all shadow-sm"
                    placeholder="Ghi chú nội dung đã dạy, bài tập về nhà, hoặc nhận xét chung về lớp học..."
                    value={lessonLog}
                    onChange={(e) => setLessonLog(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-5 border-t border-gray-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex justify-end gap-3 z-10">
              <button
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl text-gray-600 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors"
              >
                Đóng
              </button>
              <div className="w-48">
                <Button onClick={handleSave} isLoading={isLoading}>
                  <FiSave className="mr-2" /> Lưu Điểm danh
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
