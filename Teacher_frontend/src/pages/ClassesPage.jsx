import { useState, useEffect } from "react";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  FiPlus,
  FiSearch,
  FiLayers,
  FiTrash2,
  FiUsers,
  FiEdit2,
  FiFolder,
  FiArrowRight,
} from "react-icons/fi";
import { Button } from "../components/ui/Button";
import { CreateClassModal } from "../components/modals/CreateClassModal";
import {
  getClasses,
  createClass,
  deleteClass,
  updateClass,
} from "../services/classService";

export default function ClassesPage() {
  const navigate = useNavigate();

  // -----------------------------
  // State Management
  // -----------------------------
  const [classes, setClasses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState(null);

  // -----------------------------
  // Data Fetching
  // -----------------------------
  const fetchData = async () => {
    setIsLoading(true);
    try {
      const data = await getClasses();
      // Sắp xếp theo tên (A-Z) để dễ tìm kiếm
      const sortedData = data.sort((a, b) => a.name.localeCompare(b.name));
      setClasses(sortedData);
    } catch (err) {
      console.error("Lỗi tải danh sách lớp:", err);
    } finally {
      // Delay giả lập nhỏ để hiệu ứng loading mượt mà hơn
      setTimeout(() => setIsLoading(false), 300);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // -----------------------------
  // Handlers
  // -----------------------------

  // Xử lý Lưu (Tạo mới / Cập nhật)
  const handleSaveClass = async (formData) => {
    try {
      if (formData.id) {
        // Logic Update
        await updateClass(formData.id, { name: formData.name });
        setClasses((prev) =>
          prev.map((c) =>
            c.id === formData.id ? { ...c, name: formData.name } : c
          )
        );
      } else {
        // Logic Create
        const newClass = await createClass({ name: formData.name });
        setClasses((prev) => [...prev, newClass]);
      }
    } catch (err) {
      alert(err.message);
      throw err; // Ném lỗi để Modal xử lý (nếu cần)
    }
  };

  // Xử lý Xóa
  const handleDeleteClass = async (id, name, e) => {
    e.stopPropagation(); // Ngăn sự kiện click lan ra card cha
    if (!window.confirm(`Bạn chắc chắn muốn xóa lớp "${name}"?`)) return;

    try {
      await deleteClass(id);
      setClasses((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      alert("Lỗi xóa: " + err.message);
    }
  };

  // Mở Modal Sửa
  const openEditModal = (cls, e) => {
    e.stopPropagation(); // Ngăn sự kiện click lan ra card cha
    setEditingClass(cls);
    setIsModalOpen(true);
  };

  // Mở Modal Thêm mới
  const openCreateModal = () => {
    setEditingClass(null);
    setIsModalOpen(true);
  };

  // Chuyển trang sang danh sách học sinh
  const handleCardClick = (classId) => {
    navigate("/students", { state: { preSelectedClassId: classId } });
  };

  // Logic lọc danh sách theo từ khóa tìm kiếm
  const filteredClasses = classes.filter((c) =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // -----------------------------
  // Render
  // -----------------------------
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="space-y-8 pb-20 md:pb-10 max-w-7xl mx-auto"
    >
      {/* --- HEADER SECTION --- */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-3">
            <span className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg shadow-sm">
              <FiLayers size={24} />
            </span>
            Quản lý Lớp học
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 ml-1">
            Danh sách và quản lý các lớp bạn đang phụ trách
          </p>
        </div>

        <div className="w-full sm:w-auto">
          <Button
            onClick={openCreateModal}
            className="shadow-lg shadow-blue-500/30"
          >
            <FiPlus className="mr-2 text-lg" /> Tạo lớp mới
          </Button>
        </div>
      </div>

      {/* --- TOOLBAR SECTION (SEARCH) --- */}
      <div className="bg-white dark:bg-zinc-900 p-2 rounded-2xl shadow-sm border border-gray-200 dark:border-zinc-800 flex items-center transition-colors">
        <div className="relative flex-1">
          <FiSearch className="absolute top-1/2 -translate-y-1/2 left-4 text-gray-400 text-lg" />
          <input
            type="text"
            placeholder="Tìm kiếm theo tên lớp..."
            className="w-full pl-12 pr-4 py-3 bg-transparent outline-none text-gray-800 dark:text-white placeholder-gray-400 text-base"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="hidden sm:block h-8 w-px bg-gray-200 dark:bg-zinc-700 mx-4"></div>
        <div className="px-4 text-sm text-gray-500 dark:text-gray-400 hidden sm:block whitespace-nowrap">
          <strong>{filteredClasses.length}</strong> lớp học
        </div>
      </div>

      {/* --- GRID CONTENT --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        <AnimatePresence mode="popLayout">
          {isLoading ? (
            // Skeleton Loading UI
            [...Array(4)].map((_, i) => (
              <motion.div
                key={`skeleton-${i}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-gray-200 dark:border-zinc-800 h-48 animate-pulse flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="w-12 h-12 bg-gray-200 dark:bg-zinc-800 rounded-xl" />
                  <div className="space-y-2">
                    <div className="h-5 bg-gray-200 dark:bg-zinc-800 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 dark:bg-zinc-800 rounded w-1/2" />
                  </div>
                </div>
                <div className="h-px bg-gray-100 dark:bg-zinc-800" />
                <div className="flex justify-between items-center">
                  <div className="h-4 w-20 bg-gray-200 dark:bg-zinc-800 rounded" />
                  <div className="h-8 w-8 bg-gray-200 dark:bg-zinc-800 rounded-full" />
                </div>
              </motion.div>
            ))
          ) : filteredClasses.length > 0 ? (
            // Class Cards
            filteredClasses.map((c) => (
              <motion.div
                layout
                key={c.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                whileHover={{ y: -5 }}
                onClick={() => handleCardClick(c.id)}
                className="group relative bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-gray-200 dark:border-zinc-800 hover:shadow-xl hover:shadow-blue-500/10 hover:border-blue-300 dark:hover:border-blue-700 transition-all cursor-pointer flex flex-col justify-between overflow-hidden"
              >
                {/* Decorative Background Blob */}
                <div className="absolute -top-12 -right-12 w-32 h-32 bg-blue-50 dark:bg-blue-900/20 rounded-full blur-2xl group-hover:bg-blue-100 dark:group-hover:bg-blue-900/30 transition-colors duration-500" />

                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-5">
                    {/* Folder Icon */}
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 text-blue-600 dark:text-blue-400 flex items-center justify-center text-2xl shadow-inner border border-white/50 dark:border-white/5">
                      <FiFolder />
                    </div>

                    {/* Action Buttons (Show on Hover for Desktop) */}
                    <div className="flex gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => openEditModal(c, e)}
                        className="p-2 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                        title="Đổi tên"
                      >
                        <FiEdit2 size={18} />
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => handleDeleteClass(c.id, c.name, e)}
                        className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        title="Xóa lớp"
                      >
                        <FiTrash2 size={18} />
                      </motion.button>
                    </div>
                  </div>

                  {/* Class Info */}
                  <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-1 line-clamp-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {c.name}
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase font-bold text-gray-400 bg-gray-100 dark:bg-zinc-800 px-2 py-0.5 rounded tracking-wider">
                      ID: {c.id.slice(-4)}
                    </span>
                  </div>
                </div>

                {/* Footer Link */}
                <div className="relative z-10 mt-6 pt-4 border-t border-gray-100 dark:border-zinc-800 flex items-center justify-between text-sm group/link">
                  <span className="text-gray-500 dark:text-gray-400 flex items-center gap-2 font-medium group-hover/link:text-blue-600 dark:group-hover/link:text-blue-400 transition-colors">
                    <FiUsers size={16} /> Danh sách lớp
                  </span>
                  <motion.div
                    whileHover={{ x: 5 }}
                    className="w-8 h-8 rounded-full bg-gray-50 dark:bg-zinc-800 flex items-center justify-center text-gray-400 group-hover:bg-blue-600 group-hover:text-white transition-all"
                  >
                    <FiArrowRight />
                  </motion.div>
                </div>
              </motion.div>
            ))
          ) : (
            // Empty State
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="col-span-full py-20 flex flex-col items-center justify-center text-center text-gray-400"
            >
              <div className="w-24 h-24 bg-gray-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-6">
                <FiLayers size={40} className="opacity-40" />
              </div>
              <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300">
                Chưa có lớp học nào
              </h3>
              <p className="text-sm max-w-xs mx-auto mt-2 mb-6">
                {searchTerm
                  ? `Không tìm thấy kết quả cho "${searchTerm}"`
                  : "Hãy tạo lớp học đầu tiên để bắt đầu quản lý học sinh và lịch dạy."}
              </p>
              {!searchTerm && (
                <Button
                  onClick={openCreateModal}
                  variant="outline"
                  className="px-6"
                >
                  Tạo lớp ngay
                </Button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* --- MODAL --- */}
      <CreateClassModal
        key={editingClass ? editingClass.id : "create-class-modal"}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveClass}
        editingClass={editingClass}
      />
    </motion.div>
  );
}
