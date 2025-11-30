import { useState, useEffect } from "react";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import { FiX, FiLayers, FiEdit3, FiPlus, FiSave } from "react-icons/fi";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";

export function CreateClassModal({
  isOpen,
  onClose,
  onSave,
  editingClass = null,
}) {
  // -----------------------------
  // State Management
  // -----------------------------
  const [className, setClassName] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // -----------------------------
  // Effects
  // -----------------------------
  // Reset form hoặc điền dữ liệu khi mở modal
  useEffect(() => {
    if (isOpen) {
      setClassName(editingClass ? editingClass.name : "");
    }
  }, [isOpen, editingClass]);

  // -----------------------------
  // Handlers
  // -----------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!className.trim()) return;

    setIsLoading(true);
    try {
      await onSave({
        id: editingClass?.id,
        name: className,
      });
      handleClose();
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setClassName("");
    onClose();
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
            onClick={handleClose}
          />

          {/* Modal Container */}
          <motion.div
            key="modal"
            className="relative w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-zinc-800 overflow-hidden"
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm z-10">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                <span
                  className={`p-2 rounded-lg ${
                    editingClass
                      ? "bg-blue-100 dark:bg-blue-900/30 text-blue-600"
                      : "bg-green-100 dark:bg-green-900/30 text-green-600"
                  }`}
                >
                  {editingClass ? <FiEdit3 /> : <FiPlus />}
                </span>
                {editingClass ? "Cập nhật tên Lớp" : "Tạo Lớp Học Mới"}
              </h2>
              <motion.button
                onClick={handleClose}
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-500 dark:text-gray-400 transition-colors"
              >
                <FiX size={20} />
              </motion.button>
            </div>

            {/* Body */}
            <div className="p-6">
              <form
                id="classForm"
                onSubmit={handleSubmit}
                className="space-y-4"
              >
                <div className="relative group">
                  <FiLayers className="absolute top-[42px] left-4 text-gray-400 z-10" />
                  <Input
                    id="className"
                    label="Tên lớp học"
                    placeholder="Ví dụ: Toán 9A..."
                    required
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                    style={{ paddingLeft: "3rem" }}
                  />
                </div>
              </form>
            </div>

            {/* Footer */}
            <div className="p-5 border-t border-gray-100 dark:border-zinc-800 flex justify-end gap-3 bg-gray-50 dark:bg-zinc-900/50">
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2.5 rounded-xl text-gray-600 dark:text-gray-300 font-medium hover:bg-gray-200 dark:hover:bg-zinc-800 transition-colors"
              >
                Hủy bỏ
              </button>
              <div className="w-36">
                <Button type="submit" form="classForm" isLoading={isLoading}>
                  {editingClass ? (
                    <div className="flex items-center gap-2 justify-center">
                      <FiSave /> Lưu
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 justify-center">
                      <FiPlus /> Tạo lớp
                    </div>
                  )}
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
