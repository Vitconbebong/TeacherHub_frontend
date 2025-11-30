import { useState, useEffect } from "react";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import {
  FiUsers,
  FiLayers,
  FiCalendar,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiFilter,
  FiTrendingUp,
  FiActivity,
} from "react-icons/fi";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useNavigate } from "react-router-dom";
import {
  getDashboardStats,
  getClassDashboardStats,
} from "../services/dashboardService";
import { getClasses } from "../services/classService";

export default function DashboardPage() {
  const navigate = useNavigate();

  // -----------------------------
  // State Management
  // -----------------------------
  // Global State
  const [stats, setStats] = useState(null);
  const [isGlobalLoading, setIsGlobalLoading] = useState(true);

  // Class Detail State
  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [classStats, setClassStats] = useState(null);
  const [isClassLoading, setIsClassLoading] = useState(false);

  // -----------------------------
  // Data Fetching
  // -----------------------------

  // 1. Load Global Data & Class List
  useEffect(() => {
    const loadGlobalData = async () => {
      try {
        const [dashboardData, classesData] = await Promise.all([
          getDashboardStats(),
          getClasses(),
        ]);
        setStats(dashboardData);
        setClasses(classesData);

        // Auto-select first class
        if (classesData.length > 0) {
          setSelectedClassId(classesData[0].id);
        }
      } catch (err) {
        console.error("Lỗi tải dashboard:", err);
      } finally {
        // Delay giả lập để hiệu ứng mượt mà hơn
        setTimeout(() => setIsGlobalLoading(false), 500);
      }
    };
    loadGlobalData();
  }, []);

  // 2. Load Class Details
  useEffect(() => {
    if (!selectedClassId) return;

    const loadClassData = async () => {
      setIsClassLoading(true);
      try {
        const data = await getClassDashboardStats(selectedClassId);
        setClassStats(data);
      } catch (err) {
        console.error("Lỗi tải dữ liệu lớp:", err);
      } finally {
        setIsClassLoading(false);
      }
    };
    loadClassData();
  }, [selectedClassId]);

  // -----------------------------
  // Render: Loading Skeleton
  // -----------------------------
  if (isGlobalLoading) {
    return (
      <div className="space-y-8 animate-pulse max-w-7xl mx-auto pb-10">
        <div className="h-8 bg-gray-200 dark:bg-zinc-800 rounded w-1/4 mb-6"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-32 bg-gray-200 dark:bg-zinc-800 rounded-2xl"
            ></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-80 bg-gray-200 dark:bg-zinc-800 rounded-2xl"></div>
          <div className="lg:col-span-1 h-80 bg-gray-200 dark:bg-zinc-800 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-red-500">
        <FiXCircle className="text-4xl mb-2" />
        <p>Không thể tải dữ liệu bảng điều khiển.</p>
      </div>
    );
  }

  // -----------------------------
  // Main Render
  // -----------------------------
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="space-y-8 pb-10 max-w-7xl mx-auto"
    >
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-3">
          <span className="p-2 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg">
            <FiActivity size={24} />
          </span>
          Tổng quan
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 ml-1">
          Chào mừng trở lại, đây là tình hình hoạt động của hệ thống.
        </p>
      </div>

      {/* --- PHẦN 1: GLOBAL STATS --- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <DashboardCard
          title="Tổng Học sinh"
          value={stats.totalStudents}
          icon={<FiUsers size={28} />}
          color="bg-blue-500"
          gradient="from-blue-500 to-blue-600"
          onClick={() => navigate("/students")}
          delay={0}
        />
        <DashboardCard
          title="Lớp đang dạy"
          value={stats.totalClasses}
          icon={<FiLayers size={28} />}
          color="bg-purple-500"
          gradient="from-purple-500 to-purple-600"
          onClick={() => navigate("/classes")}
          delay={0.1}
        />
        <DashboardCard
          title="Lịch dạy tháng này"
          value={stats.totalSchedulesThisMonth}
          icon={<FiCalendar size={28} />}
          color="bg-orange-500"
          gradient="from-orange-500 to-orange-600"
          onClick={() => navigate("/schedule")}
          delay={0.2}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Biểu đồ Sĩ số */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2 bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-zinc-800"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2">
              <FiTrendingUp className="text-green-500" /> Thống kê Sĩ số
            </h3>
          </div>
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stats.classStats}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#374151"
                  opacity={0.1}
                  vertical={false}
                />
                <XAxis
                  dataKey="className"
                  stroke="#9CA3AF"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  dy={10}
                />
                <YAxis
                  stroke="#9CA3AF"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  cursor={{ fill: "rgba(0,0,0,0.05)", radius: 8 }}
                  contentStyle={{
                    backgroundColor: "#18181b",
                    border: "1px solid #27272a",
                    borderRadius: "12px",
                    color: "#fff",
                    boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
                  }}
                  itemStyle={{ color: "#e4e4e7" }}
                />
                <Bar
                  dataKey="studentCount"
                  name="Số học sinh"
                  fill="#3b82f6"
                  radius={[6, 6, 6, 6]}
                  barSize={32}
                  animationDuration={1500}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Lịch hôm nay */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-1 bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-zinc-800 flex flex-col h-full"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2">
              <FiClock className="text-blue-500" /> Lịch hôm nay
            </h3>
            <span className="text-xs font-bold bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 px-2.5 py-1 rounded-full border border-blue-100 dark:border-blue-900/50">
              {new Date().toLocaleDateString("vi-VN", {
                weekday: "short",
                day: "numeric",
                month: "numeric",
              })}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1 custom-scrollbar max-h-[320px]">
            {stats.todaySchedules.length > 0 ? (
              stats.todaySchedules.map((sch) => (
                <motion.div
                  key={sch.id}
                  whileHover={{ scale: 1.02 }}
                  className="p-4 rounded-xl bg-gray-50 dark:bg-zinc-800/50 border border-gray-100 dark:border-zinc-700/50 hover:bg-white dark:hover:bg-zinc-800 hover:shadow-sm transition-all group"
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold text-blue-600 bg-blue-100 dark:bg-blue-900/30 px-2 py-1 rounded-md">
                      {new Date(sch.startTime).toLocaleTimeString("vi-VN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <span className="text-xs text-gray-500 font-medium bg-white dark:bg-zinc-700 px-2 py-1 rounded-md border border-gray-100 dark:border-zinc-600">
                      {sch.className}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-gray-800 dark:text-white line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {sch.title}
                  </p>
                </motion.div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-400 text-sm text-center py-10 opacity-70">
                <div className="w-16 h-16 bg-gray-50 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-3">
                  <FiCalendar className="text-2xl opacity-50" />
                </div>
                <p>Hôm nay không có lịch dạy.</p>
                <p className="text-xs mt-1 text-gray-500">
                  Hãy tận hưởng ngày nghỉ!
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* --- PHẦN 2: CLASS DETAILS --- */}
      <div className="pt-8 border-t border-gray-200 dark:border-zinc-800">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-800 dark:text-white">
              Thống kê Chi tiết
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
              Theo dõi chuyên cần và tình hình từng lớp
            </p>
          </div>

          {/* Filter Dropdown */}
          <div className="relative w-full sm:w-64 z-20 group">
            <FiFilter className="absolute top-1/2 -translate-y-1/2 left-3 text-gray-400 group-hover:text-blue-500 transition-colors" />
            <select
              className="w-full pl-10 pr-10 py-3 bg-white dark:bg-zinc-900 border border-gray-300 dark:border-zinc-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-gray-800 dark:text-white appearance-none cursor-pointer transition-all shadow-sm hover:border-blue-300 dark:hover:border-blue-700"
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {/* Custom Arrow */}
            <div className="absolute top-1/2 -translate-y-1/2 right-3 pointer-events-none text-gray-400 text-xs group-hover:text-blue-500 transition-colors">
              ▼
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {isClassLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-12 text-center text-gray-400 bg-gray-50 dark:bg-zinc-900/50 rounded-2xl border border-dashed border-gray-200 dark:border-zinc-800"
            >
              <div className="inline-block w-8 h-8 border-2 border-current border-t-transparent rounded-full animate-spin mb-2 text-blue-500"></div>
              <p>Đang tải dữ liệu lớp học...</p>
            </motion.div>
          ) : classStats ? (
            <motion.div
              key="content"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Mini Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <MiniStatCard
                  title="Đã hoàn thành"
                  value={classStats.totalCompleted}
                  icon={<FiCheckCircle />}
                  color="text-green-600 bg-green-100 dark:bg-green-900/20 border-green-200 dark:border-green-800"
                />
                <MiniStatCard
                  title="Sắp diễn ra"
                  value={classStats.totalScheduled}
                  icon={<FiClock />}
                  color="text-blue-600 bg-blue-100 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800"
                />
                <MiniStatCard
                  title="Đã hủy"
                  value={classStats.totalCanceled}
                  icon={<FiXCircle />}
                  color="text-red-600 bg-red-100 dark:bg-red-900/20 border-red-200 dark:border-red-800"
                />
              </div>

              {/* Student List Table */}
              <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-gray-200 dark:border-zinc-800 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full text-left text-sm">
                    <thead className="bg-gray-50 dark:bg-zinc-800/80 text-gray-500 dark:text-gray-400 font-semibold border-b border-gray-100 dark:border-zinc-800">
                      <tr>
                        <th className="p-4 pl-6">Học sinh</th>
                        <th className="p-4 text-center">Đi học</th>
                        <th className="p-4 text-center">Nghỉ học</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-zinc-800">
                      {classStats.students.length > 0 ? (
                        classStats.students.map((s, idx) => (
                          <motion.tr
                            key={s.id}
                            initial={{ opacity: 0, x: -10 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            onClick={() => navigate(`/students/${s.id}`)}
                            className="hover:bg-blue-50/50 dark:hover:bg-blue-900/10 transition-colors cursor-pointer group"
                          >
                            <td className="p-4 pl-6 font-medium text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                              {s.fullName}
                              <span className="text-xs text-gray-400 font-normal ml-2 bg-gray-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded border border-gray-200 dark:border-zinc-700">
                                {s.studentCode}
                              </span>
                            </td>
                            <td className="p-4 text-center">
                              <span className="inline-block min-w-[2rem] py-0.5 rounded-md bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400 font-bold text-xs">
                                {s.attendedCount}
                              </span>
                            </td>
                            <td className="p-4 text-center">
                              {s.absentCount > 0 ? (
                                <span className="inline-block min-w-[2rem] py-0.5 rounded-md bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400 font-bold text-xs">
                                  {s.absentCount}
                                </span>
                              ) : (
                                <span className="text-gray-300 text-xs">-</span>
                              )}
                            </td>
                          </motion.tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan="3"
                            className="p-12 text-center text-gray-500 italic"
                          >
                            <div className="flex flex-col items-center gap-2 opacity-60">
                              <FiUsers size={24} />
                              Lớp học này chưa có dữ liệu học sinh.
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

// -----------------------------
// Sub-components
// -----------------------------

const DashboardCard = ({
  title,
  value,
  icon,
  // eslint-disable-next-line no-unused-vars
  color,
  gradient,
  onClick,
  delay,
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    whileHover={{ y: -5, boxShadow: "0 10px 30px -10px rgba(0,0,0,0.1)" }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-zinc-800 flex items-center justify-between cursor-pointer transition-all group overflow-hidden relative"
  >
    {/* Background Decoration */}
    <div
      className={`absolute -right-4 -bottom-4 w-24 h-24 rounded-full opacity-10 bg-gradient-to-br ${gradient} blur-2xl group-hover:scale-150 transition-transform duration-500`}
    />

    <div className="relative z-10">
      <p className="text-sm font-medium text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-300 transition-colors">
        {title}
      </p>
      <h4 className="text-3xl font-bold text-gray-900 dark:text-white mt-1 group-hover:scale-105 transition-transform origin-left">
        {value}
      </h4>
    </div>
    <div
      className={`relative z-10 w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient} text-white flex items-center justify-center shadow-lg shadow-current/30 group-hover:rotate-12 transition-transform duration-300`}
    >
      {icon}
    </div>
  </motion.div>
);

const MiniStatCard = ({ title, value, icon, color }) => (
  <motion.div
    whileHover={{ scale: 1.02 }}
    className={`bg-white dark:bg-zinc-900 p-4 rounded-xl border flex items-center gap-4 transition-all shadow-sm ${color}`}
  >
    <div
      className={`w-10 h-10 rounded-full flex items-center justify-center text-lg bg-white/80 dark:bg-black/20 backdrop-blur-sm shadow-sm`}
    >
      {icon}
    </div>
    <div>
      <p className="text-[10px] uppercase font-bold tracking-wider opacity-70">
        {title}
      </p>
      <h4 className="text-xl font-bold">{value}</h4>
    </div>
  </motion.div>
);
