import { useState, useEffect } from "react";
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from "framer-motion";
import {
  FiX,
  FiHash,
  FiBookOpen,
  FiCheckCircle,
  FiMessageSquare,
  FiEdit3,
  FiAlertCircle,
} from "react-icons/fi";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import {
  createScoreEntry,
  updateScoreEntry,
} from "../../services/scoreService";

// -----------------------------
// Constants
// -----------------------------
const PLACEHOLDER_SUBJECT_ID = "6915e7b81b74e9fceb104dbb";
const SUGGESTED_SCORE_TYPES = [
  "Kiểm tra 15'",
  "Kiểm tra 1 tiết",
  "Thi giữa kỳ",
  "Thi cuối kỳ",
  "Điểm miệng",
  "Nhận xét",
];

export function AddScoreModal({
  isOpen,
  onClose,
  studentId,
  onSave,
  editingScore = null,
}) {
  // -----------------------------
  // State Management
  // -----------------------------
  const [isScoreMode, setIsScoreMode] = useState(true);
  const [formData, setFormData] = useState({
    subjectId: PLACEHOLDER_SUBJECT_ID,
    scoreType: "",
    scoreValue: null,
    comment: "",
    studentId: studentId,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // -----------------------------
  // Effects
  // -----------------------------
  useEffect(() => {
    if (!isOpen) return;

    // Reset form or Fill data if editing
    if (editingScore) {
      setFormData({
        subjectId: editingScore.subjectId || PLACEHOLDER_SUBJECT_ID,
        scoreType: editingScore.scoreType,
        scoreValue: editingScore.scoreValue,
        comment: editingScore.comment || "",
        studentId: studentId,
      });
      setIsScoreMode(editingScore.scoreValue !== null);
    } else {
      setFormData({
        subjectId: PLACEHOLDER_SUBJECT_ID,
        scoreType: "",
        scoreValue: null,
        comment: "",
        studentId: studentId,
      });
      setIsScoreMode(true);
    }
    setError(null);
  }, [isOpen, editingScore, studentId]);

  // -----------------------------
  // Handlers
  // -----------------------------
  const handleChange = (e) => {
    const { id, value, type } = e.target;
    // Xử lý giá trị số nếu là input number
    const processedValue =
      type === "number" && value !== "" ? parseFloat(value) : value;

    setFormData((prev) => ({ ...prev, [id]: processedValue }));
    if (error) setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    // 1. Validate Loại đánh giá
    if (!formData.scoreType.trim()) {
      setError("Vui lòng nhập hoặc chọn Loại đánh giá.");
      setIsLoading(false);
      return;
    }

    // 2. Prepare Data
    let dataToSend = { ...formData };

    if (!isScoreMode) {
      dataToSend.scoreValue = null; // Chế độ nhận xét -> ko có điểm
    } else {
      // Chế độ chấm điểm -> phải có điểm hoặc null nếu xóa
      dataToSend.scoreValue =
        formData.scoreValue !== null && formData.scoreValue !== ""
          ? formData.scoreValue
          : null;
    }

    // 3. Validate Content
    if (dataToSend.scoreValue === null && !dataToSend.comment.trim()) {
      setError("Vui lòng nhập Điểm số hoặc viết Nhận xét.");
      setIsLoading(false);
      return;
    }

    try {
      if (editingScore) {
        await updateScoreEntry(editingScore.id, dataToSend);
      } else {
        await createScoreEntry(dataToSend);
      }

      if (onSave) onSave();
      onClose();
    } catch (err) {
      console.error(err);
      setError(err.message || "Đã xảy ra lỗi, vui lòng thử lại.");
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
                <span className="p-2 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-lg">
                  <FiEdit3 />
                </span>
                {editingScore ? "Cập nhật Tiến trình" : "Ghi nhận Tiến trình"}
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
                id="addScoreForm"
                onSubmit={handleSubmit}
                className="space-y-6"
              >
                {/* 1. Mode Switch */}
                <div className="bg-gray-100 dark:bg-zinc-800 p-1.5 rounded-xl flex shadow-inner">
                  {[
                    { label: "Chấm Điểm", icon: FiCheckCircle, mode: true },
                    { label: "Nhận Xét", icon: FiMessageSquare, mode: false },
                    // eslint-disable-next-line no-unused-vars
                  ].map(({ label, icon: Icon, mode }) => (
                    <motion.button
                      key={label}
                      type="button"
                      onClick={() => {
                        setIsScoreMode(mode);
                        setError(null);
                      }}
                      className={`flex-1 flex items-center justify-center py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 relative overflow-hidden ${
                        isScoreMode === mode
                          ? "bg-white dark:bg-zinc-700 text-blue-600 dark:text-blue-400 shadow-sm"
                          : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                      }`}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Icon
                        className={`mr-2 ${
                          isScoreMode === mode ? "text-blue-500" : ""
                        }`}
                      />
                      {label}
                    </motion.button>
                  ))}
                </div>

                {/* 2. Error Message */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300 rounded-xl text-sm border border-red-100 dark:border-red-800 flex items-start gap-2"
                    >
                      <FiAlertCircle className="mt-0.5 shrink-0" />
                      <span>{error}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* 3. Score Type (Input with Datalist) */}
                <div className="relative group">
                  <FiBookOpen className="absolute top-[42px] left-4 text-gray-400 z-10" />
                  <Input
                    id="scoreType"
                    label="Loại đánh giá"
                    list="scoreTypeOptions"
                    placeholder="Ví dụ: Kiểm tra 15'..."
                    value={formData.scoreType}
                    onChange={handleChange}
                    style={{ paddingLeft: "3rem" }}
                  />
                  <datalist id="scoreTypeOptions">
                    {SUGGESTED_SCORE_TYPES.map((type) => (
                      <option key={type} value={type} />
                    ))}
                  </datalist>
                </div>

                {/* 4. Score Value (Conditional) */}
                <AnimatePresence mode="wait">
                  {isScoreMode && (
                    <motion.div
                      key="score-input"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="relative group">
                        <FiHash className="absolute top-[42px] left-4 text-gray-400 z-10" />
                        <Input
                          id="scoreValue"
                          label="Điểm số (Thang 10)"
                          type="number"
                          step="0.1"
                          min="0"
                          max="10"
                          placeholder="Ví dụ: 8.5"
                          value={
                            formData.scoreValue !== null
                              ? formData.scoreValue
                              : ""
                          }
                          onChange={handleChange}
                          style={{ paddingLeft: "3rem" }}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* 5. Comment */}
                <div className="relative">
                  <label
                    htmlFor="comment"
                    className="text-sm font-semibold text-gray-700 dark:text-gray-300 ml-1 mb-2 block"
                  >
                    {isScoreMode
                      ? "Nhận xét kèm theo (Tùy chọn)"
                      : "Nội dung nhận xét *"}
                  </label>
                  <textarea
                    id="comment"
                    rows="4"
                    placeholder="Nhập đánh giá chi tiết về sự tiến bộ của học sinh..."
                    value={formData.comment}
                    onChange={handleChange}
                    className="w-full p-4 bg-white dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 rounded-xl outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all text-gray-900 dark:text-white resize-none text-base placeholder-gray-400"
                  />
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
                <Button type="submit" form="addScoreForm" isLoading={isLoading}>
                  {editingScore
                    ? "Lưu Thay Đổi"
                    : isScoreMode
                    ? "Lưu Điểm Số"
                    : "Lưu Nhận Xét"}
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
