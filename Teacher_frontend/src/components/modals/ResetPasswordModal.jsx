import { useState } from "react";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import { FiX, FiLock, FiRefreshCw, FiCheck, FiKey } from "react-icons/fi";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";

export function ResetPasswordModal({
  isOpen,
  onClose,
  onConfirm,
  studentName,
}) {
  // -----------------------------
  // State Management
  // -----------------------------
  const [password, setPassword] = useState("");
  const [useDefault, setUseDefault] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  // -----------------------------
  // Handlers
  // -----------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Nếu chọn nhập tay mà chưa nhập -> return (Input có required nhưng check thêm cho chắc)
    if (!useDefault && !password.trim()) {
      return;
    }

    setIsLoading(true);
    try {
      // Nếu dùng mặc định thì gửi null để backend tự xử lý
      await onConfirm(useDefault ? null : password);

      // Reset state sau khi thành công
      setPassword("");
      setUseDefault(true);
      onClose();
    } catch (error) {
      console.error("Lỗi đặt lại mật khẩu:", error);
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
            className="relative w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-zinc-800 overflow-hidden"
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm z-10">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                <span className="p-2 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 rounded-lg">
                  <FiLock />
                </span>
                Đặt lại Mật khẩu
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

            {/* Content */}
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                Bạn đang thực hiện đặt lại mật khẩu cho tài khoản phụ huynh của
                em{" "}
                <strong className="text-blue-600 dark:text-blue-400">
                  {studentName}
                </strong>
                .
              </p>

              {/* Option 1: Default Password */}
              <motion.div
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setUseDefault(true)}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center gap-4 ${
                  useDefault
                    ? "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800"
                    : "bg-white dark:bg-zinc-900 border-gray-200 dark:border-zinc-700 hover:border-blue-300"
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                    useDefault
                      ? "bg-blue-600 border-blue-600 text-white"
                      : "border-gray-400 dark:border-zinc-600"
                  }`}
                >
                  {useDefault && <FiCheck size={14} strokeWidth={3} />}
                </div>
                <div>
                  <p className="font-semibold text-gray-800 dark:text-white text-sm">
                    Sử dụng mật khẩu mặc định
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    Mật khẩu sẽ là:{" "}
                    <span className="font-mono font-bold bg-gray-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded text-gray-800 dark:text-gray-200">
                      123456
                    </span>
                  </p>
                </div>
              </motion.div>

              {/* Option 2: Manual Input */}
              <motion.div
                whileHover={!useDefault ? {} : { scale: 1.01 }}
                onClick={() => setUseDefault(false)}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  !useDefault
                    ? "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 ring-1 ring-blue-500/20"
                    : "bg-white dark:bg-zinc-900 border-gray-200 dark:border-zinc-700 hover:border-blue-300"
                }`}
              >
                <div className="flex items-center gap-4 mb-1">
                  <div
                    className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                      !useDefault
                        ? "bg-blue-600 border-blue-600 text-white"
                        : "border-gray-400 dark:border-zinc-600"
                    }`}
                  >
                    {!useDefault && <FiCheck size={14} strokeWidth={3} />}
                  </div>
                  <p className="font-semibold text-gray-800 dark:text-white text-sm">
                    Nhập mật khẩu thủ công
                  </p>
                </div>

                {/* Animated Input Field */}
                <AnimatePresence>
                  {!useDefault && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, marginTop: 0 }}
                      animate={{ opacity: 1, height: "auto", marginTop: 12 }}
                      exit={{ opacity: 0, height: 0, marginTop: 0 }}
                      className="overflow-hidden pl-10"
                    >
                      <div className="relative group">
                        <FiKey className="absolute top-[42px] left-4 text-gray-400 z-10" />
                        <Input
                          autoFocus
                          id="password"
                          label="Mật khẩu mới"
                          type="text"
                          placeholder="Nhập mật khẩu..."
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          style={{ paddingLeft: "3rem" }}
                          onClick={(e) => e.stopPropagation()}
                          required={!useDefault}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Footer Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-zinc-800 font-medium transition-colors text-sm"
                >
                  Hủy bỏ
                </button>
                <div className="w-auto">
                  <Button
                    type="submit"
                    isLoading={isLoading}
                    className="px-6 py-2.5"
                  >
                    <FiRefreshCw className="mr-2" /> Xác nhận Đổi
                  </Button>
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
