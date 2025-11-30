import { useState, useEffect, useMemo } from "react";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import {
  FiAward,
  FiBookOpen,
  FiMessageSquare,
  FiCalendar,
  FiBarChart2,
} from "react-icons/fi";
import {
  getMyScores,
  getMyStudentProfile,
} from "../services/studentPortalService";

export default function MyScoresPage() {
  // -----------------------------
  // State Management
  // -----------------------------
  const [scores, setScores] = useState([]);
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // -----------------------------
  // Data Fetching
  // -----------------------------
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const [scoresData, profileData] = await Promise.all([
          getMyScores(),
          getMyStudentProfile(),
        ]);
        setScores(scoresData);
        setProfile(profileData);
      } catch (err) {
        console.error("Lỗi tải dữ liệu điểm số:", err);
      } finally {
        // Delay nhỏ để tạo cảm giác mượt mà
        setTimeout(() => setIsLoading(false), 300);
      }
    };
    loadData();
  }, []);

  // -----------------------------
  // Calculations (Memoized)
  // -----------------------------
  const stats = useMemo(() => {
    // Sắp xếp: Mới nhất lên đầu
    const sorted = [...scores].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    // Lọc điểm số hợp lệ
    const validScores = scores.filter(
      (s) => s.scoreValue !== null && s.scoreValue !== undefined
    );

    // Tính trung bình
    const avgScore =
      validScores.length > 0
        ? (
            validScores.reduce((sum, s) => sum + Number(s.scoreValue), 0) /
            validScores.length
          ).toFixed(1)
        : "N/A";

    // Đếm nhận xét
    const commentCount = scores.filter((s) => s.comment).length;

    return { sorted, avgScore, commentCount, totalTests: scores.length };
  }, [scores]);

  // -----------------------------
  // Render
  // -----------------------------
  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-3">
            <span className="p-2 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-lg">
              <FiBarChart2 size={24} />
            </span>
            Kết quả học tập
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 ml-1">
            Bảng điểm và nhận xét của học viên{" "}
            {profile ? (
              <span className="font-bold text-blue-600 dark:text-blue-400">
                {profile.studentFullName}
              </span>
            ) : (
              "..."
            )}
          </p>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {isLoading ? (
          // Skeleton Loading
          <motion.div
            key="skeleton"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-24 bg-gray-200 dark:bg-zinc-800 rounded-2xl animate-pulse"
                />
              ))}
            </div>
            <div className="h-64 bg-gray-200 dark:bg-zinc-800 rounded-2xl animate-pulse" />
          </motion.div>
        ) : (
          // Main Content
          <motion.div
            key="content"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            {/* Thống kê Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <StatCard
                icon={<FiAward />}
                title="Điểm Trung Bình"
                value={stats.avgScore}
                color="bg-green-500"
                delay={0}
              />
              <StatCard
                icon={<FiBookOpen />}
                title="Bài kiểm tra"
                value={stats.totalTests}
                color="bg-blue-500"
                delay={0.1}
              />
              <StatCard
                icon={<FiMessageSquare />}
                title="Lời nhận xét"
                value={stats.commentCount}
                color="bg-orange-500"
                delay={0.2}
              />
            </div>

            {/* Bảng điểm chi tiết */}
            <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-gray-200 dark:border-zinc-800 overflow-hidden">
              <div className="p-6 border-b border-gray-100 dark:border-zinc-800 flex items-center justify-between">
                <h3 className="text-lg font-bold text-gray-800 dark:text-white">
                  Chi tiết Điểm số
                </h3>
                <span className="text-xs bg-gray-100 dark:bg-zinc-800 text-gray-500 px-3 py-1 rounded-full">
                  {stats.sorted.length} bản ghi
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-gray-50 dark:bg-zinc-800/50 text-gray-500 dark:text-gray-400 uppercase tracking-wider text-xs font-semibold">
                    <tr>
                      <th className="p-4 pl-6">Ngày kiểm tra</th>
                      <th className="p-4">Loại điểm</th>
                      <th className="p-4 text-center">Điểm số</th>
                      <th className="p-4">Nhận xét của Giáo viên</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-zinc-800">
                    {stats.sorted.length > 0 ? (
                      stats.sorted.map((s, index) => (
                        <motion.tr
                          key={index}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="hover:bg-blue-50/50 dark:hover:bg-blue-900/10 transition-colors group"
                        >
                          <td className="p-4 pl-6 text-gray-600 dark:text-gray-300 font-medium whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <FiCalendar
                                className="text-gray-400 group-hover:text-blue-500 transition-colors"
                                size={16}
                              />
                              {new Date(s.createdAt).toLocaleDateString(
                                "vi-VN",
                                {
                                  year: "numeric",
                                  month: "2-digit",
                                  day: "2-digit",
                                }
                              )}
                            </div>
                          </td>
                          <td className="p-4 font-medium text-gray-800 dark:text-gray-200">
                            <span className="bg-gray-100 dark:bg-zinc-800 px-2 py-1 rounded text-xs text-gray-600 dark:text-gray-300">
                              {s.scoreType}
                            </span>
                          </td>
                          <td className="p-4 text-center">
                            {s.scoreValue !== null ? (
                              <span
                                className={`inline-flex items-center justify-center w-10 h-8 rounded-lg font-bold text-sm shadow-sm border ${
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
                              <span className="text-gray-300 text-2xl leading-none">
                                -
                              </span>
                            )}
                          </td>
                          <td className="p-4">
                            {s.comment ? (
                              <p className="text-gray-600 dark:text-gray-400 italic text-sm line-clamp-2 hover:line-clamp-none transition-all">
                                "{s.comment}"
                              </p>
                            ) : (
                              <span className="text-gray-300 text-xs italic">
                                Không có nhận xét
                              </span>
                            )}
                          </td>
                        </motion.tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan="4"
                          className="p-12 text-center text-gray-400 italic bg-gray-50/30 dark:bg-zinc-900/30"
                        >
                          <div className="flex flex-col items-center gap-2">
                            <FiBookOpen size={32} className="opacity-20" />
                            Chưa có dữ liệu điểm số nào được ghi nhận.
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// -----------------------------
// Sub-components
// -----------------------------
const StatCard = ({ icon, title, value, color, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.4 }}
    whileHover={{ y: -5 }}
    className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-zinc-800 flex items-center gap-5 hover:shadow-lg hover:shadow-blue-500/5 transition-all"
  >
    <div
      className={`w-14 h-14 rounded-2xl ${color} text-white flex items-center justify-center text-2xl shadow-lg shadow-current/30`}
    >
      {icon}
    </div>
    <div>
      <p className="text-xs text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider mb-1">
        {title}
      </p>
      <h4 className="text-3xl font-bold text-gray-900 dark:text-white">
        {value}
      </h4>
    </div>
  </motion.div>
);
