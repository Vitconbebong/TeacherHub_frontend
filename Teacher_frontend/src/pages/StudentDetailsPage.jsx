import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import {
  FiArrowLeft,
  FiAward,
  FiEdit2,
  FiPlus,
  FiBookOpen,
  FiUser,
  FiPhone,
  FiCalendar,
  FiTrash2,
  FiActivity,
  FiShield,
} from "react-icons/fi";
import { Button } from "../components/ui/Button";
import { AddScoreModal } from "../components/modals/AddScoreModal";
import { EditStudentModal } from "../components/modals/EditStudentModal";
import { getStudentScores, deleteScoreEntry } from "../services/scoreService";
import {
  getStudentProfile,
  updateStudentInClass,
} from "../services/studentService";

export default function StudentDetailsPage() {
  const { studentId } = useParams();
  const navigate = useNavigate();

  // #region State Management

  // Data State
  const [studentProfile, setStudentProfile] = useState(null);
  const [scores, setScores] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modal State
  const [isScoreModalOpen, setIsScoreModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingScore, setEditingScore] = useState(null);

  // #endregion

  // #region Effects: Data Fetching

  const fetchScores = async (id) => {
    try {
      const scoresData = await getStudentScores(id);
      setScores(scoresData);
    } catch (err) {
      console.error("Failed to load scores:", err);
      setScores([]);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const profile = await getStudentProfile(studentId);
        setStudentProfile(profile);
        await fetchScores(studentId);
      } catch (err) {
        console.error("Failed to load student details:", err);
        setStudentProfile(null);
      } finally {
        // Small delay for smooth UI transition
        setTimeout(() => setIsLoading(false), 300);
      }
    };
    loadData();
  }, [studentId]);

  // #endregion

  // #region Logic & Helpers

  // Calculate statistics
  const latestScores = [...scores].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  const validScores = scores.filter(
    (s) => s.scoreValue !== null && s.scoreValue !== undefined
  );

  const avgScore =
    validScores.length > 0
      ? (
          validScores.reduce((sum, s) => sum + Number(s.scoreValue), 0) /
          validScores.length
        ).toFixed(1)
      : "N/A";

  // #endregion

  // #region Handlers

  const handleDeleteScore = async (id) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa mục đánh giá này?")) return;
    try {
      await deleteScoreEntry(id);
      setScores((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      alert("Lỗi xóa: " + err.message);
    }
  };

  const handleUpdateStudent = async (id, updateData) => {
    try {
      // API call with classRoomId from current profile context
      await updateStudentInClass(studentProfile.classRoomId, id, updateData);

      // Optimistic UI Update
      setStudentProfile((prev) => ({ ...prev, ...updateData }));

      // Close modal is handled inside the modal component logic usually,
      // but if we control it here we can close it or show success message.
      // alert("Cập nhật hồ sơ thành công!");
    } catch (err) {
      alert("Lỗi cập nhật: " + err.message);
      // Re-throw to let the modal handle loading state if needed
      throw err;
    }
  };

  // eslint-disable-next-line no-unused-vars
  const openAddScoreModal = () => {
    setEditingScore(null);
    setIsScoreModalOpen(true);
  };

  const openEditScoreModal = (score) => {
    setEditingScore(score);
    setIsScoreModalOpen(true);
  };

  // #endregion

  // #region Render: Loading State

  if (isLoading) {
    return (
      <div className="space-y-8 animate-pulse max-w-7xl mx-auto pb-10">
        <div className="flex items-center gap-4 border-b border-gray-200 dark:border-zinc-800 pb-4">
          <div className="w-10 h-10 bg-gray-200 dark:bg-zinc-800 rounded-lg" />
          <div className="h-8 bg-gray-200 dark:bg-zinc-800 rounded w-1/3" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 h-96 bg-gray-200 dark:bg-zinc-800 rounded-2xl" />
          <div className="lg:col-span-8 space-y-6">
            <div className="grid grid-cols-3 gap-4 h-32">
              <div className="bg-gray-200 dark:bg-zinc-800 rounded-2xl" />
              <div className="bg-gray-200 dark:bg-zinc-800 rounded-2xl" />
              <div className="bg-gray-200 dark:bg-zinc-800 rounded-2xl" />
            </div>
            <div className="h-64 bg-gray-200 dark:bg-zinc-800 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!studentProfile) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-20 h-20 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mb-4 text-red-500">
          <FiActivity size={32} />
        </div>
        <h3 className="text-lg font-bold text-gray-800 dark:text-white">
          Hồ sơ không tồn tại
        </h3>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Không tìm thấy thông tin học sinh này.
        </p>
        <Button onClick={() => navigate(-1)} className="mt-4" variant="outline">
          Quay lại
        </Button>
      </div>
    );
  }

  // #endregion

  // #region Render: Main Content

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 max-w-7xl mx-auto pb-20"
    >
      {/* Header */}
      <div className="flex items-center gap-4 pb-4 border-b border-gray-200 dark:border-zinc-800">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate(-1)}
          className="p-2.5 rounded-xl bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors shadow-sm"
          title="Quay lại danh sách"
        >
          <FiArrowLeft size={20} />
        </motion.button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Hồ sơ Học sinh
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Quản lý thông tin chi tiết và tiến trình học tập
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT COLUMN: Profile Info */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-4 space-y-6"
        >
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-zinc-800 h-full flex flex-col">
            <div className="flex flex-col items-center text-center mb-8 relative">
              <div className="w-28 h-28 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/40 dark:to-indigo-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center text-5xl font-bold mb-4 shadow-inner ring-4 ring-white dark:ring-zinc-800">
                {studentProfile.studentFullName.charAt(0)}
              </div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {studentProfile.studentFullName}
              </h2>
              <span className="mt-2 px-3 py-1 rounded-full bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-300 text-xs font-mono font-bold border border-gray-200 dark:border-zinc-700 tracking-wide">
                {studentProfile.studentCode || "NO CODE"}
              </span>
              <div
                className={`absolute top-0 right-0 w-3 h-3 rounded-full border-2 border-white dark:border-zinc-900 ${
                  studentProfile.status === "Inactive"
                    ? "bg-gray-400"
                    : "bg-green-500"
                }`}
                title={
                  studentProfile.status === "Inactive" ? "Đã nghỉ" : "Đang học"
                }
              />
            </div>

            <div className="space-y-5 pt-6 border-t border-gray-100 dark:border-zinc-800 flex-1">
              <InfoRow
                icon={<FiShield className="text-green-500" />}
                label="Phụ huynh"
                value={studentProfile.parentFullName}
              />
              <InfoRow
                icon={<FiPhone className="text-blue-500" />}
                label="Liên hệ (TK)"
                value={studentProfile.parentUsername}
                highlight
              />
              <InfoRow
                icon={<FiCalendar className="text-orange-500" />}
                label="Ngày sinh"
                value={
                  studentProfile.studentDateOfBirth
                    ? new Date(
                        studentProfile.studentDateOfBirth
                      ).toLocaleDateString("vi-VN")
                    : "---"
                }
              />
            </div>

            <div className="mt-8 pt-6 border-t border-gray-100 dark:border-zinc-800">
              <Button
                onClick={() => setIsEditModalOpen(true)}
                variant="outline"
                className="w-full justify-center group hover:border-blue-500 hover:text-blue-600 dark:hover:border-blue-500 dark:hover:text-blue-400"
              >
                <FiEdit2 className="mr-2 group-hover:scale-110 transition-transform" />{" "}
                Chỉnh sửa hồ sơ
              </Button>
            </div>
          </div>
        </motion.div>

        {/* RIGHT COLUMN: Stats & History */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-8 space-y-6"
        >
          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              icon={<FiAward />}
              title="Điểm Trung Bình"
              value={avgScore}
              color="bg-green-500"
              gradient="from-green-500 to-emerald-600"
            />
            <StatCard
              icon={<FiBookOpen />}
              title="Bài Kiểm Tra"
              value={scores.length}
              color="bg-blue-500"
              gradient="from-blue-500 to-indigo-600"
            />

            {/* Add Button Card */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setIsScoreModalOpen(true)}
              className="bg-white dark:bg-zinc-900 p-1 rounded-2xl shadow-sm border border-dashed border-gray-300 dark:border-zinc-700 flex items-center justify-center cursor-pointer group hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-all min-h-[100px]"
            >
              <div className="flex flex-col items-center gap-2 text-gray-500 dark:text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-zinc-800 flex items-center justify-center group-hover:bg-white dark:group-hover:bg-zinc-900 transition-colors shadow-sm">
                  <FiPlus size={24} />
                </div>
                <span className="text-sm font-semibold">Thêm Đánh Giá</span>
              </div>
            </motion.div>
          </div>

          {/* Score History Table */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-gray-200 dark:border-zinc-800 overflow-hidden min-h-[400px]">
            <div className="p-6 border-b border-gray-100 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-800/30 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2">
                <FiActivity className="text-blue-500" /> Lịch sử Học tập
              </h3>
              <span className="text-xs bg-white dark:bg-zinc-800 px-3 py-1 rounded-full border border-gray-200 dark:border-zinc-700 text-gray-500">
                {latestScores.length} bản ghi
              </span>
            </div>

            <ScoreHistoryTable
              scores={latestScores}
              onEdit={openEditScoreModal}
              onDelete={handleDeleteScore}
            />
          </div>
        </motion.div>
      </div>

      {/* Modals */}
      <AddScoreModal
        isOpen={isScoreModalOpen}
        onClose={() => setIsScoreModalOpen(false)}
        studentId={studentId}
        onSave={() => fetchScores(studentId)}
        editingScore={editingScore}
      />

      <EditStudentModal
        key={isEditModalOpen ? "edit-open" : "edit-closed"}
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        student={studentProfile}
        onUpdate={handleUpdateStudent}
      />
    </motion.div>
  );

  // #endregion
}

// #region Sub-Components

const InfoRow = ({ icon, label, value, highlight }) => (
  <div className="flex items-center justify-between text-sm p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-zinc-800/50 transition-colors">
    <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400">
      <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-zinc-800 flex items-center justify-center text-lg">
        {icon}
      </div>
      <span className="font-medium">{label}</span>
    </div>
    <span
      className={`font-semibold ${
        highlight
          ? "text-blue-600 dark:text-blue-400 font-mono bg-blue-50 dark:bg-blue-900/20 px-2 py-0.5 rounded"
          : "text-gray-900 dark:text-white"
      }`}
    >
      {value || "---"}
    </span>
  </div>
);

// eslint-disable-next-line no-unused-vars
const StatCard = ({ icon, title, value, color, gradient }) => (
  <motion.div
    whileHover={{ y: -5 }}
    className="bg-white dark:bg-zinc-900 p-5 rounded-2xl shadow-sm border border-gray-200 dark:border-zinc-800 flex items-center gap-4 relative overflow-hidden"
  >
    <div
      className={`absolute -right-4 -bottom-4 w-20 h-20 rounded-full opacity-10 bg-gradient-to-br ${gradient} blur-xl`}
    />

    <div
      className={`relative z-10 w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} text-white flex items-center justify-center text-xl shadow-lg shadow-current/30`}
    >
      {icon}
    </div>
    <div className="relative z-10">
      <p className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider mb-0.5">
        {title}
      </p>
      <h4 className="text-2xl font-bold text-gray-900 dark:text-white leading-none">
        {value}
      </h4>
    </div>
  </motion.div>
);

const ScoreHistoryTable = ({ scores, onEdit, onDelete }) => (
  <div className="overflow-x-auto">
    <table className="min-w-full text-left text-sm">
      <thead className="bg-gray-50/50 dark:bg-zinc-800/50 border-b border-gray-100 dark:border-zinc-800">
        <tr className="text-gray-500 dark:text-gray-400">
          <th className="p-4 pl-6 font-semibold">Loại đánh giá</th>
          <th className="p-4 font-semibold text-center">Điểm số</th>
          <th className="p-4 font-semibold">Nhận xét chi tiết</th>
          <th className="p-4 font-semibold whitespace-nowrap text-right">
            Ngày tạo
          </th>
          <th className="p-4 font-semibold text-right pr-6">Hành động</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-100 dark:divide-zinc-800">
        {scores.length > 0 ? (
          scores.map((s, index) => (
            <motion.tr
              key={index}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="hover:bg-blue-50/30 dark:hover:bg-blue-900/10 transition-colors group"
            >
              <td className="p-4 pl-6 font-medium text-gray-800 dark:text-gray-200">
                <span className="bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 px-2 py-1 rounded text-xs">
                  {s.scoreType}
                </span>
              </td>
              <td className="p-4 text-center">
                {s.scoreValue !== null ? (
                  <span
                    className={`inline-flex w-10 h-8 items-center justify-center rounded-lg font-bold text-sm shadow-sm border ${
                      s.scoreValue >= 8
                        ? "bg-green-50 border-green-200 text-green-600 dark:bg-green-900/20 dark:border-green-800 dark:text-green-400"
                        : s.scoreValue >= 5
                        ? "bg-yellow-50 border-yellow-200 text-yellow-600 dark:bg-yellow-900/20 dark:border-yellow-800 dark:text-yellow-400"
                        : "bg-red-50 border-red-200 text-red-600 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400"
                    }`}
                  >
                    {s.scoreValue}
                  </span>
                ) : (
                  <span className="text-gray-300 text-xs font-mono">--</span>
                )}
              </td>
              <td className="p-4 text-gray-600 dark:text-gray-400">
                {s.comment ? (
                  <p className="line-clamp-2 max-w-xs" title={s.comment}>
                    {s.comment}
                  </p>
                ) : (
                  <span className="text-gray-300 text-xs italic">
                    Không có nhận xét
                  </span>
                )}
              </td>
              <td className="p-4 text-right text-gray-500 text-xs whitespace-nowrap font-mono">
                {new Date(s.createdAt).toLocaleDateString("vi-VN")}
              </td>
              <td className="p-4 pr-6 text-right">
                <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => onEdit(s)}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                    title="Chỉnh sửa"
                  >
                    <FiEdit2 size={16} />
                  </button>
                  <button
                    onClick={() => onDelete(s.id)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    title="Xóa"
                  >
                    <FiTrash2 size={16} />
                  </button>
                </div>
              </td>
            </motion.tr>
          ))
        ) : (
          <tr>
            <td colSpan="5" className="p-12 text-center text-gray-400 italic">
              <div className="flex flex-col items-center gap-2">
                <FiBookOpen size={24} className="opacity-20" />
                Chưa có dữ liệu đánh giá nào.
              </div>
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
);

// #endregion
