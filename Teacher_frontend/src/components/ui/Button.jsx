// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";

// -----------------------------
// Component Button (UI Core)
// -----------------------------
export function Button({
  children,
  isLoading,
  className = "", // Cho phép truyền thêm class từ ngoài (để override w-full nếu cần)
  type = "button",
  ...props
}) {
  return (
    <motion.button
      type={type}
      // --- Animation Props ---
      whileHover={{ scale: 1.02 }} // Hiệu ứng nổi nhẹ khi di chuột (Desktop)
      whileTap={{ scale: 0.95 }} // Hiệu ứng nhấn xuống (Quan trọng cho Mobile)
      whileFocus={{
        boxShadow: "0 0 0 4px rgba(59, 130, 246, 0.4)", // Ring focus sáng hơn
        scale: 1.01,
      }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }} // Physics nảy hơn chút
      // --- Style Classes ---
      // Base: Flexbox center, bo góc, bóng đổ
      // Mobile: min-h-[44px] để đảm bảo vùng chạm ngón tay (Touch Target)
      className={`
        relative w-full min-h-[44px] py-3 px-5 
        bg-primary hover:bg-blue-600 active:bg-blue-700 
        text-white font-semibold text-sm sm:text-base 
        rounded-xl shadow-lg shadow-blue-500/30 
        flex justify-center items-center gap-2
        disabled:opacity-70 disabled:cursor-not-allowed disabled:shadow-none
        outline-none select-none transition-colors
        ${className} 
      `}
      disabled={isLoading}
      {...props}
    >
      {/* --- Loading State Render --- */}
      {isLoading ? (
        <>
          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          <span className="opacity-80 text-sm">Đang xử lý...</span>
        </>
      ) : (
        children
      )}
    </motion.button>
  );
}
