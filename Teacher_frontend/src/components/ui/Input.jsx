// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";

// -----------------------------
// Component Input (UI Core)
// -----------------------------
export function Input({
  label,
  id,
  className = "", // Class tùy chỉnh cho thẻ input chính
  containerClassName = "", // Class tùy chỉnh cho container bao ngoài
  ...props
}) {
  return (
    <div className={`flex flex-col gap-2 mb-4 text-left ${containerClassName}`}>
      {/* --- Label Section --- */}
      {label && (
        <label
          htmlFor={id}
          className="text-sm font-semibold text-gray-700 dark:text-gray-300 ml-1 cursor-pointer"
        >
          {label}
        </label>
      )}

      {/* --- Input Field with Animation --- */}
      <motion.input
        id={id}
        // --- Animation Props ---
        initial={false}
        whileFocus={{
          scale: 1.01,
          boxShadow: "0 0 0 4px rgba(59, 130, 246, 0.25)", // Highlight Ring khi focus
          borderColor: "#3b82f6", // Màu xanh primary
        }}
        whileHover={{ scale: 1.005 }} // Nổi nhẹ khi di chuột
        transition={{ type: "spring", stiffness: 400, damping: 20 }}
        // --- Style Classes ---
        // Mobile: text-base (16px) để tránh iOS tự động zoom khi nhập liệu
        // Layout: min-h-[46px] để đồng bộ chiều cao với Button
        // Visual: rounded-xl để bo góc mềm mại giống Button
        className={`
          w-full px-4 py-3 min-h-[46px]
          bg-white dark:bg-zinc-900 
          border border-gray-300 dark:border-zinc-700 
          rounded-xl outline-none 
          text-gray-900 dark:text-white text-base
          placeholder-gray-400 dark:placeholder-zinc-600
          transition-colors duration-200
          disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed
          ${className}
        `}
        {...props}
      />
    </div>
  );
}
