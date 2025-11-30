import { useState, useEffect } from "react";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import {
  FiX,
  FiBell,
  FiLayers,
  FiGlobe,
  FiType,
  FiSend,
  FiEdit3,
  FiSave,
  FiFileText,
  FiCheckCircle,
} from "react-icons/fi";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import { getClasses } from "../../services/classService";
import {
  createAnnouncement,
  updateAnnouncement,
} from "../../services/announcementService";

export function CreateAnnouncementModal({
  isOpen,
  onClose,
  onSuccess,
  editingItem = null,
}) {
  // State
  const [classes, setClasses] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    scope: "ClassRoom",
    targetId: "",
  });

  // Effect: Load Data & Set Form
  useEffect(() => {
    if (isOpen) {
      // 1. Load danh sách lớp
      getClasses()
        .then((data) => {
          console.log("Danh sách lớp:", data); // Debug
          setClasses(data);

          // 2. Nếu đang SỬA -> Điền dữ liệu cũ
          if (editingItem) {
            setFormData({
              title: editingItem.title,
              content: editingItem.content,
              scope: editingItem.scope,
              targetId: editingItem.targetId || "",
            });
          }
          // 3. Nếu đang TẠO MỚI -> Reset form
          else {
            // Tự động chọn lớp đầu tiên nếu có
            const defaultClassId = data.length > 0 ? data[0].id : "";
            setFormData({
              title: "",
              content: "",
              scope: "ClassRoom",
              targetId: defaultClassId,
            });
          }
        })
        .catch((err) => {
          console.error("Lỗi tải lớp:", err);
          setClasses([]);
        });
    }
  }, [isOpen, editingItem]);

  // Handlers
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation: Nếu chọn gửi cho Lớp mà chưa chọn lớp nào
    if (formData.scope === "ClassRoom" && !formData.targetId) {
      alert("Vui lòng chọn một lớp học hoặc tạo lớp mới trước.");
      return;
    }

    setIsLoading(true);
    try {
      if (editingItem) {
        // Logic Sửa
        await updateAnnouncement(editingItem.id, {
          title: formData.title,
          content: formData.content,
        });
        alert("Cập nhật thông báo thành công!");
      } else {
        // Logic Tạo mới
        const payload = {
          ...formData,
          // Nếu Global thì targetId phải null
          targetId: formData.scope === "Global" ? null : formData.targetId,
        };
        await createAnnouncement(payload);
        alert("Đã gửi thông báo thành công!");
      }

      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      alert("Lỗi: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const isEditMode = !!editingItem;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />

      {/* Modal Content */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="relative w-full max-w-lg bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-zinc-800 overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-800/30">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
            {isEditMode ? (
              <FiEdit3 className="text-blue-500" />
            ) : (
              <FiBell className="text-orange-500" />
            )}
            {isEditMode ? "Cập nhật Thông báo" : "Tạo Thông báo Mới"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-500 transition-colors"
          >
            <FiX size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto custom-scrollbar">
          <form
            id="announcementForm"
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            {/* 1. Scope Selection (Chỉ hiện khi Tạo mới) */}
            {!isEditMode && (
              <div className="space-y-3">
                <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Phạm vi gửi tin
                </label>
                <div className="bg-gray-100 dark:bg-zinc-800 p-1.5 rounded-xl flex shadow-inner">
                  {[
                    {
                      value: "ClassRoom",
                      label: "Lớp học cụ thể",
                      icon: FiLayers,
                    },
                    {
                      value: "Global",
                      label: "Toàn hệ thống",
                      icon: FiGlobe,
                    },
                    // eslint-disable-next-line no-unused-vars
                  ].map(({ value, label, icon: Icon }) => (
                    <motion.button
                      key={value}
                      type="button"
                      onClick={() => setFormData({ ...formData, scope: value })}
                      className={`flex-1 flex items-center justify-center py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                        formData.scope === value
                          ? "bg-white dark:bg-zinc-700 text-blue-600 dark:text-blue-400 shadow-sm"
                          : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                      }`}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Icon className="mr-2" /> {label}
                    </motion.button>
                  ))}
                </div>
              </div>
            )}

            {/* 2. Dropdown chọn lớp (Chỉ hiện khi Mode=ClassRoom và Tạo mới) */}
            <AnimatePresence>
              {!isEditMode && formData.scope === "ClassRoom" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="relative group">
                    <FiCheckCircle className="absolute top-[42px] left-4 text-gray-400 z-10" />
                    <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 ml-1 mb-2 block">
                      Chọn lớp nhận tin
                    </label>
                    <div className="relative">
                      <select
                        id="targetId"
                        value={formData.targetId}
                        onChange={handleChange}
                        className="w-full pl-12 pr-10 py-3 min-h-[46px] bg-white dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 text-gray-900 dark:text-white rounded-xl outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all appearance-none cursor-pointer"
                      >
                        {classes.length > 0 ? (
                          classes.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))
                        ) : (
                          <option value="" disabled>
                            Bạn chưa có lớp nào
                          </option>
                        )}
                      </select>
                      <div className="absolute top-1/2 -translate-y-1/2 right-4 pointer-events-none text-gray-400">
                        ▼
                      </div>
                    </div>
                    {classes.length === 0 && (
                      <p className="text-xs text-red-500 mt-2 ml-1">
                        * Bạn cần tạo Lớp học trước khi gửi thông báo riêng.
                      </p>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 3. Title Input */}
            <div className="relative">
              <FiType className="absolute top-[42px] left-4 text-gray-400 z-10" />
              <Input
                id="title"
                label="Tiêu đề thông báo"
                placeholder="Ví dụ: Thông báo nghỉ lễ..."
                value={formData.title}
                onChange={handleChange}
                required
                style={{ paddingLeft: "3rem" }}
              />
            </div>

            {/* 4. Content Textarea */}
            <div className="relative">
              <label
                htmlFor="content"
                className="text-sm font-semibold text-gray-700 dark:text-gray-300 ml-1 mb-2 flex items-center gap-2"
              >
                <FiFileText /> Nội dung chi tiết
              </label>
              <textarea
                id="content"
                rows="5"
                placeholder="Nhập nội dung chi tiết của thông báo..."
                className="w-full p-4 bg-white dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 rounded-xl outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all text-gray-900 dark:text-white resize-none text-base placeholder-gray-400"
                value={formData.content}
                onChange={handleChange}
                required
              />
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 dark:border-zinc-800 flex justify-end gap-3 bg-white dark:bg-zinc-900">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="px-5 py-2.5 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-zinc-800 font-medium transition-colors disabled:opacity-50"
          >
            Hủy bỏ
          </button>

          <div className="w-44">
            <Button type="submit" form="announcementForm" isLoading={isLoading}>
              <div className="flex items-center justify-center gap-2 w-full whitespace-nowrap">
                {isEditMode ? (
                  <>
                    <FiSave className="text-lg" /> <span>Lưu thay đổi</span>
                  </>
                ) : (
                  <>
                    <FiSend className="text-lg" /> <span>Gửi Thông Báo</span>
                  </>
                )}
              </div>
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
