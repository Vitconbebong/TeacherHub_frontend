import { useState, useRef } from "react";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import * as XLSX from "xlsx";
import {
  FiX,
  FiUpload,
  FiDownload,
  FiCheckCircle,
  FiAlertCircle,
  FiFileText,
  FiDatabase,
  FiLoader,
} from "react-icons/fi";
import { Button } from "../ui/Button";
import { addStudentToClass } from "../../services/studentService";

export function ImportStudentsModal({
  isOpen,
  onClose,
  classId,
  onImportSuccess,
}) {
  // -----------------------------
  // State Management
  // -----------------------------
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [previewData, setPreviewData] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0, errors: 0 });
  const [logs, setLogs] = useState([]);

  // -----------------------------
  // Handlers
  // -----------------------------

  // 1. Tải file mẫu
  const handleDownloadTemplate = () => {
    const headers = [
      {
        "Họ tên học sinh": "Nguyễn Văn A",
        "Mã học sinh (Tùy chọn)": "HS001",
        "Ngày sinh (dd/mm/yyyy)": "05/05/2010",
        "Họ tên phụ huynh": "Nguyễn Văn B",
        "SĐT phụ huynh (Tài khoản)": "0912345678",
        "Mật khẩu mặc định": "123456",
      },
    ];
    const worksheet = XLSX.utils.json_to_sheet(headers);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "DanhSachMau");
    XLSX.writeFile(workbook, "Mau_DanhSachHocSinh.xlsx");
  };

  // 2. Parse ngày Việt Nam
  const parseVNData = (dateVal) => {
    if (!dateVal) return null;
    const dateStr = String(dateVal).trim();

    // Excel serial date
    if (!isNaN(dateStr) && !dateStr.includes("/") && !dateStr.includes("-")) {
      const date = new Date((dateStr - (25567 + 2)) * 86400 * 1000);
      return date.toISOString().split("T")[0];
    }

    // String date
    const parts = dateStr.split(/[/.-]/);
    if (parts.length === 3) {
      const day = parts[0].padStart(2, "0");
      const month = parts[1].padStart(2, "0");
      let year = parts[2];
      if (year.length === 2) year = "20" + year;
      if (parseInt(month) > 12 || parseInt(day) > 31) return null;
      return `${year}-${month}-${day}`;
    }
    return null;
  };

  // 3. Chọn file & đọc dữ liệu
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setLogs([]);
    setProgress({ current: 0, total: 0, errors: 0 });

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const binaryStr = evt.target.result;
        const workbook = XLSX.read(binaryStr, {
          type: "binary",
          cellDates: false,
        });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];

        const jsonData = XLSX.utils.sheet_to_json(sheet, {
          defval: "",
          raw: false,
          dateNF: "dd/mm/yyyy",
        });

        const mappedData = jsonData
          .map((row) => ({
            studentFullName: row["Họ tên học sinh"] || "",
            studentCode: row["Mã học sinh (Tùy chọn)"] || "",
            studentDateOfBirth: parseVNData(row["Ngày sinh (dd/mm/yyyy)"]),
            parentFullName: row["Họ tên phụ huynh"] || "",
            parentUsername: row["SĐT phụ huynh (Tài khoản)"]
              ? String(row["SĐT phụ huynh (Tài khoản)"])
              : "",
            parentPassword: row["Mật khẩu mặc định"]
              ? String(row["Mật khẩu mặc định"])
              : "123456",
            classRoomId: classId,
          }))
          .filter((item) => item.studentFullName && item.parentUsername);

        setPreviewData(mappedData);
      } catch (error) {
        console.error("Lỗi đọc file:", error);
        alert("File không hợp lệ hoặc bị lỗi.");
      }
    };
    reader.readAsBinaryString(selectedFile);
  };

  // 4. Thực hiện Import
  const handleImport = async () => {
    if (!classId) {
      alert("Chưa chọn lớp học!");
      return;
    }
    setIsProcessing(true);
    let successCount = 0;
    let errorCount = 0;
    const newLogs = [];
    setProgress({ current: 0, total: previewData.length, errors: 0 });

    for (let i = 0; i < previewData.length; i++) {
      const student = previewData[i];
      try {
        await addStudentToClass(student);
        successCount++;
        newLogs.push({
          status: "ok",
          msg: `Đã thêm: ${student.studentFullName}`,
        });
      } catch (err) {
        errorCount++;
        newLogs.push({
          status: "error",
          msg: `Lỗi ${student.studentFullName}: ${err.message}`,
        });
      }

      // Update progress
      setProgress({
        current: i + 1,
        total: previewData.length,
        errors: errorCount,
      });
      // Update logs (limit to last 50 to avoid performance issues if large)
      setLogs((prev) => [...prev, ...newLogs].slice(-50));
    }

    setIsProcessing(false);
    if (successCount > 0) {
      onImportSuccess();
      alert(`Hoàn tất! Thành công: ${successCount}, Lỗi: ${errorCount}`);
      if (errorCount === 0) onClose();
    }
  };

  // Reset state when closing
  const handleClose = () => {
    if (isProcessing) return; // Prevent closing while processing
    setFile(null);
    setPreviewData([]);
    setLogs([]);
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
            className="relative w-full max-w-3xl bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-zinc-800 overflow-hidden flex flex-col max-h-[90vh]"
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm z-10">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                <span className="p-2 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-lg">
                  <FiDatabase />
                </span>
                Nhập danh sách từ Excel
              </h2>
              <motion.button
                onClick={handleClose}
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-500 dark:text-gray-400 transition-colors"
                disabled={isProcessing}
              >
                <FiX size={20} />
              </motion.button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-6 scroll-smooth custom-scrollbar">
              {/* 1. File Selection Area */}
              {!isProcessing && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  {/* Upload Zone */}
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => fileInputRef.current.click()}
                    className="border-2 border-dashed border-gray-300 dark:border-zinc-700 rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer hover:border-green-500 hover:bg-green-50 dark:hover:bg-green-900/10 transition-all text-center group h-40"
                  >
                    <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center text-green-600 mb-3 group-hover:scale-110 transition-transform">
                      <FiUpload size={24} />
                    </div>
                    <p className="font-semibold text-gray-700 dark:text-gray-200">
                      {file ? file.name : "Chọn file Excel (.xlsx)"}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Kéo thả hoặc nhấn để tải lên
                    </p>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      accept=".xlsx, .xls"
                      className="hidden"
                    />
                  </motion.div>

                  {/* Template Download */}
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleDownloadTemplate}
                    className="border border-gray-200 dark:border-zinc-800 rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 dark:hover:bg-zinc-800 transition-all text-center h-40"
                  >
                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center text-blue-600 mb-3">
                      <FiDownload size={24} />
                    </div>
                    <p className="font-semibold text-gray-700 dark:text-gray-200">
                      Tải file mẫu
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Sử dụng đúng định dạng để tránh lỗi
                    </p>
                  </motion.div>
                </div>
              )}

              {/* 2. Preview & Progress Status */}
              {(previewData.length > 0 || isProcessing) && (
                <div className="border border-gray-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm">
                  {/* Status Bar */}
                  <div className="bg-gray-50 dark:bg-zinc-800/50 p-4 border-b border-gray-200 dark:border-zinc-800 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      {isProcessing ? (
                        <FiLoader className="animate-spin text-blue-500" />
                      ) : (
                        <FiFileText className="text-gray-500" />
                      )}
                      <span className="font-bold text-sm text-gray-700 dark:text-gray-300">
                        {isProcessing
                          ? `Đang xử lý: ${progress.current}/${progress.total}`
                          : `Tìm thấy ${previewData.length} bản ghi hợp lệ`}
                      </span>
                    </div>
                    {isProcessing && (
                      <span className="text-xs text-orange-500 animate-pulse font-medium">
                        Đang nhập dữ liệu...
                      </span>
                    )}
                  </div>

                  {/* Progress Bar */}
                  {isProcessing && (
                    <div className="h-1.5 w-full bg-gray-200 dark:bg-zinc-700">
                      <motion.div
                        className="h-full bg-blue-500 rounded-r-full"
                        initial={{ width: 0 }}
                        animate={{
                          width: `${
                            (progress.current / progress.total) * 100
                          }%`,
                        }}
                        transition={{ ease: "linear" }}
                      />
                    </div>
                  )}

                  {/* Data Table / Logs */}
                  <div className="max-h-64 overflow-y-auto custom-scrollbar bg-white dark:bg-zinc-900">
                    {isProcessing ? (
                      // LOGS VIEW
                      <div className="p-4 space-y-2">
                        {logs.map((log, idx) => (
                          <motion.div
                            key={idx}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className={`text-xs flex items-center gap-2 p-2 rounded-lg ${
                              log.status === "ok"
                                ? "bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400"
                                : "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400"
                            }`}
                          >
                            {log.status === "ok" ? (
                              <FiCheckCircle />
                            ) : (
                              <FiAlertCircle />
                            )}
                            <span className="truncate">{log.msg}</span>
                          </motion.div>
                        ))}
                        <div
                          ref={(el) =>
                            el && el.scrollIntoView({ behavior: "smooth" })
                          }
                        />
                      </div>
                    ) : (
                      // PREVIEW TABLE
                      <table className="w-full text-left text-xs">
                        <thead className="bg-gray-50 dark:bg-zinc-800/80 sticky top-0 z-10">
                          <tr className="text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-zinc-800">
                            <th className="p-3 font-semibold">STT</th>
                            <th className="p-3 font-semibold">Họ tên HS</th>
                            <th className="p-3 font-semibold">Phụ huynh</th>
                            <th className="p-3 font-semibold">
                              Tài khoản (SĐT)
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-zinc-800">
                          {previewData.map((row, idx) => (
                            <tr
                              key={idx}
                              className="hover:bg-blue-50/50 dark:hover:bg-blue-900/10 transition-colors"
                            >
                              <td className="p-3 text-gray-400">{idx + 1}</td>
                              <td className="p-3 font-medium text-gray-800 dark:text-white">
                                {row.studentFullName}
                              </td>
                              <td className="p-3 text-gray-600 dark:text-gray-400">
                                {row.parentFullName}
                              </td>
                              <td className="p-3 font-mono text-blue-600 dark:text-blue-400">
                                {row.parentUsername}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-5 border-t border-gray-100 dark:border-zinc-800 flex justify-end gap-3 bg-gray-50 dark:bg-zinc-900/50">
              <button
                type="button"
                onClick={handleClose}
                disabled={isProcessing}
                className="px-5 py-2.5 rounded-xl text-gray-600 dark:text-gray-300 font-medium hover:bg-gray-200 dark:hover:bg-zinc-800 transition-colors disabled:opacity-50"
              >
                Đóng
              </button>

              <div className="w-48">
                {previewData.length > 0 && !isProcessing && (
                  <Button onClick={handleImport} isLoading={isProcessing}>
                    <FiCheckCircle className="mr-2" /> Xác nhận Nhập
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
