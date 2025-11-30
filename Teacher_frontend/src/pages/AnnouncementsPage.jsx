import { useState, useEffect } from "react";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import {
  FiPlus,
  FiBell,
  FiGlobe,
  FiLayers,
  FiClock,
  FiEdit2,
  FiTrash2,
  FiRefreshCw,
} from "react-icons/fi";
import { Button } from "../components/ui/Button";
import { CreateAnnouncementModal } from "../components/modals/CreateAnnouncementModal";
import {
  getMyAnnouncements,
  deleteAnnouncement,
} from "../services/announcementService";
// 1. Import service lấy danh sách lớp
import { getClasses } from "../services/classService";

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [classesMap, setClassesMap] = useState({}); // 2. State lưu bản đồ ID -> Tên lớp
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      // 3. Gọi song song: Lấy Thông báo VÀ Lấy Danh sách lớp
      const [annData, classData] = await Promise.all([
        getMyAnnouncements(),
        getClasses().catch(() => []), // Nếu lỗi (ví dụ mạng lag), trả về mảng rỗng để không crash
      ]);

      // 4. Tạo bản đồ: { "id_lop_abc": "Lớp Toán 9A", ... }
      const map = {};
      if (classData && classData.length > 0) {
        classData.forEach((c) => {
          map[c.id] = c.name;
        });
      }
      setClassesMap(map);

      // Sắp xếp tin mới nhất lên đầu
      const sortedData = annData.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );
      setAnnouncements(sortedData);
    } catch (err) {
      console.error("Lỗi tải dữ liệu:", err);
    } finally {
      setTimeout(() => setIsLoading(false), 300);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- Handlers ---
  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa thông báo này không?")) return;
    try {
      await deleteAnnouncement(id);
      setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    } catch (e) {
      alert("Lỗi xóa: " + e.message);
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleCreate = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 pb-10 max-w-5xl mx-auto"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-3">
            <span className="p-2 bg-orange-100 dark:bg-orange-900/30 text-orange-600 rounded-lg">
              <FiBell size={24} />
            </span>
            Bảng tin & Thông báo
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 ml-1">
            Quản lý tin tức gửi tới phụ huynh và học sinh
          </p>
        </div>

        <div className="flex gap-3 w-full sm:w-auto">
          <motion.button
            whileHover={{ scale: 1.05, rotate: 180 }}
            whileTap={{ scale: 0.95 }}
            onClick={fetchData}
            disabled={isLoading}
            className="p-3 rounded-xl bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-gray-500 hover:text-blue-600 dark:text-gray-400 transition-colors shadow-sm"
            title="Làm mới danh sách"
          >
            <FiRefreshCw className={isLoading ? "animate-spin" : ""} />
          </motion.button>

          <div className="w-full sm:w-auto">
            <Button
              onClick={handleCreate}
              className="shadow-lg shadow-blue-500/30"
            >
              <FiPlus className="mr-2 text-lg" /> Tạo thông báo
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {isLoading ? (
            <div className="text-center p-10 text-gray-500">
              Đang tải dữ liệu...
            </div>
          ) : announcements.length > 0 ? (
            announcements.map((item) => (
              <motion.div
                layout
                key={item.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="group relative bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-zinc-800 overflow-hidden transition-all hover:shadow-md hover:border-blue-300 dark:hover:border-blue-700"
              >
                {/* Dải màu phân loại */}
                <div
                  className={`absolute left-0 top-0 bottom-0 w-1.5 transition-colors ${
                    item.scope === "Global" ? "bg-orange-500" : "bg-blue-500"
                  }`}
                />

                <div className="pl-4">
                  <div className="flex flex-wrap justify-between items-start mb-3 gap-2">
                    <div className="flex items-center gap-3">
                      {/* HIỂN THỊ SCOPE VÀ TÊN LỚP */}
                      {item.scope === "Global" ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-orange-50 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400 text-xs font-bold border border-orange-100 dark:border-orange-900/30">
                          <FiGlobe /> Toàn hệ thống
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400 text-xs font-bold border border-blue-100 dark:border-blue-900/30">
                          <FiLayers />
                          {/* 5. SỬA TẠI ĐÂY: Dùng classesMap để hiển thị tên */}
                          Lớp: {classesMap[item.targetId] || "Lớp học"}
                        </span>
                      )}

                      <span className="flex items-center gap-1.5 text-xs text-gray-400 font-medium bg-gray-100 dark:bg-zinc-800 px-2 py-1 rounded-lg">
                        <FiClock />
                        {new Date(item.createdAt).toLocaleDateString("vi-VN", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        onClick={() => handleEdit(item)}
                        className="p-2 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                      >
                        <FiEdit2 size={18} />
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        onClick={() => handleDelete(item.id)}
                        className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      >
                        <FiTrash2 size={18} />
                      </motion.button>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-2 line-clamp-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-line">
                      {item.content}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-16 text-gray-400">
              Chưa có thông báo nào.
            </div>
          )}
        </AnimatePresence>
      </div>

      <CreateAnnouncementModal
        key={editingItem ? editingItem.id : "create-modal"}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchData}
        editingItem={editingItem}
      />
    </motion.div>
  );
}
