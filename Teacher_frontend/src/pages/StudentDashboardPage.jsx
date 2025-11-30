import { useState, useEffect } from "react";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import {
  FiUser,
  FiBell,
  FiCalendar,
  FiClock,
  FiMapPin,
  FiCheckCircle,
  FiInfo,
  FiBook,
} from "react-icons/fi";
import {
  getMyStudentProfile,
  getMyAnnouncements,
} from "../services/studentPortalService";
import { getMySchedules } from "../services/scheduleService";

// #region Helper Components

const SkeletonLoader = () => (
  <div className="space-y-6 animate-pulse">
    {/* Banner Skeleton */}
    <div className="h-48 bg-gray-200 dark:bg-zinc-800 rounded-3xl w-full" />
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* List Skeleton */}
      <div className="h-64 bg-gray-200 dark:bg-zinc-800 rounded-2xl" />
      <div className="h-64 bg-gray-200 dark:bg-zinc-800 rounded-2xl" />
    </div>
  </div>
);

// eslint-disable-next-line no-unused-vars
const EmptyState = ({ icon: Icon, message, subMessage }) => (
  <div className="flex flex-col items-center justify-center py-12 text-center bg-gray-50 dark:bg-zinc-800/50 rounded-2xl border border-dashed border-gray-200 dark:border-zinc-700">
    <div className="w-16 h-16 bg-white dark:bg-zinc-800 rounded-full flex items-center justify-center shadow-sm mb-3 text-gray-400">
      <Icon size={28} />
    </div>
    <h3 className="text-gray-900 dark:text-white font-medium">{message}</h3>
    {subMessage && <p className="text-gray-500 text-sm mt-1">{subMessage}</p>}
  </div>
);

// #endregion

export default function StudentDashboardPage() {
  // #region State Management
  const [profile, setProfile] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [todaySchedules, setTodaySchedules] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  // #endregion

  // #region Effects: Data Fetching
  useEffect(() => {
    const loadData = async () => {
      try {
        const [profileData, annData, scheduleData] = await Promise.all([
          getMyStudentProfile(),
          getMyAnnouncements(),
          getMySchedules(),
        ]);

        setProfile(profileData);
        // Sort announcements by newest first
        setAnnouncements(
          annData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        );

        // Filter Today's Schedules
        const today = new Date().toDateString();
        const todays = scheduleData
          .filter((s) => {
            const sDate = new Date(s.startTime || s.StartTime);
            return sDate.toDateString() === today;
          })
          .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));

        setTodaySchedules(todays);
      } catch (err) {
        console.error("Failed to load dashboard data:", err);
      } finally {
        // Small delay for smooth transition
        setTimeout(() => setIsLoading(false), 500);
      }
    };
    loadData();
  }, []);
  // #endregion

  // #region Helpers
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Chào buổi sáng";
    if (hour < 18) return "Chào buổi chiều";
    return "Chào buổi tối";
  };
  // #endregion

  // #region Render
  if (isLoading) return <SkeletonLoader />;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 max-w-7xl mx-auto pb-10"
    >
      {/* 1. Welcome Banner */}
      <div className="relative bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-8 md:p-10 text-white shadow-xl overflow-hidden">
        {/* Decorative Background Elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/4 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-40 h-40 bg-blue-400/20 rounded-full translate-y-1/3 -translate-x-1/4 blur-2xl" />

        <div className="relative z-10">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h1 className="text-3xl md:text-4xl font-bold mb-3">
              {getGreeting()}, phụ huynh em {profile?.studentFullName}! 👋
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-blue-100">
              <div className="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-lg backdrop-blur-sm border border-white/10">
                <FiUser />
                <span className="text-sm">Mã học sinh:</span>
                <span className="font-mono font-bold text-white tracking-wider">
                  {profile?.studentCode || "N/A"}
                </span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-lg backdrop-blur-sm border border-white/10">
                <FiCalendar />
                <span className="text-sm">
                  Hôm nay: {new Date().toLocaleDateString("vi-VN")}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* 2. Today's Schedule Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-zinc-800 flex flex-col"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
              <span className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-lg">
                <FiClock size={20} />
              </span>
              Lịch học hôm nay
            </h2>
            <span className="bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-300 text-xs font-bold px-3 py-1 rounded-full">
              {todaySchedules.length} buổi
            </span>
          </div>

          <div className="space-y-4 flex-1">
            {todaySchedules.length > 0 ? (
              todaySchedules.map((sch, index) => {
                const isCompleted = sch.status === "Completed";
                const startTime = new Date(sch.startTime).toLocaleTimeString(
                  "vi-VN",
                  { hour: "2-digit", minute: "2-digit" }
                );
                const endTime = new Date(sch.endTime).toLocaleTimeString(
                  "vi-VN",
                  { hour: "2-digit", minute: "2-digit" }
                );

                return (
                  <motion.div
                    key={sch.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * index }}
                    className={`p-4 rounded-2xl border transition-all hover:shadow-md ${
                      isCompleted
                        ? "bg-green-50/50 dark:bg-green-900/10 border-green-200 dark:border-green-900/30"
                        : "bg-white dark:bg-zinc-800 border-gray-200 dark:border-zinc-700"
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex gap-4">
                        {/* Time Box */}
                        <div className="flex flex-col items-center justify-center bg-gray-100 dark:bg-zinc-700/50 rounded-xl px-3 py-2 min-w-[80px]">
                          <span className="text-lg font-bold text-gray-800 dark:text-white">
                            {startTime}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            đến {endTime}
                          </span>
                        </div>

                        <div>
                          <h3 className="font-bold text-gray-800 dark:text-white text-lg leading-tight">
                            {sch.title}
                          </h3>
                          <div className="flex items-center gap-2 mt-1 text-sm text-gray-500 dark:text-gray-400">
                            <FiMapPin size={14} className="text-blue-500" />
                            <span>{sch.className || "Lớp học"}</span>
                          </div>
                        </div>
                      </div>

                      {/* Status Badge */}
                      {isCompleted ? (
                        <span className="flex items-center gap-1 text-xs font-bold text-green-600 bg-green-100 dark:bg-green-900/30 px-2.5 py-1 rounded-full whitespace-nowrap">
                          <FiCheckCircle size={12} /> Đã học
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs font-bold text-blue-600 bg-blue-100 dark:bg-blue-900/30 px-2.5 py-1 rounded-full whitespace-nowrap">
                          <FiCalendar size={12} /> Sắp tới
                        </span>
                      )}
                    </div>
                  </motion.div>
                );
              })
            ) : (
              <EmptyState
                icon={FiBook}
                message="Hôm nay con không có lịch học"
                subMessage="Hãy dành thời gian ôn bài hoặc nghỉ ngơi nhé! 🎉"
              />
            )}
          </div>
        </motion.div>

        {/* 3. Announcements Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-zinc-800 flex flex-col max-h-[500px]"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
              <span className="p-2 bg-orange-100 dark:bg-orange-900/30 text-orange-600 rounded-lg">
                <FiBell size={20} />
              </span>
              Thông báo mới
            </h2>
          </div>

          <div className="space-y-4 overflow-y-auto custom-scrollbar flex-1 pr-2 -mr-2">
            {announcements.length > 0 ? (
              announcements.map((ann, index) => (
                <motion.div
                  key={ann.id}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * index }}
                  className="p-4 rounded-2xl bg-gray-50 dark:bg-zinc-800/50 border border-gray-100 dark:border-zinc-700/50 hover:bg-white dark:hover:bg-zinc-800 hover:shadow-sm transition-all"
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400 bg-white dark:bg-zinc-700 px-2 py-0.5 rounded border border-gray-100 dark:border-zinc-600">
                      {new Date(ann.createdAt).toLocaleDateString("vi-VN")}
                    </span>
                    {/* Badge Scope (Optional) */}
                    {ann.scope === "Global" && (
                      <span className="text-[10px] text-orange-600 bg-orange-100 dark:bg-orange-900/20 px-2 py-0.5 rounded-full font-bold">
                        Toàn hệ thống
                      </span>
                    )}
                  </div>

                  <h3 className="font-bold text-gray-800 dark:text-white text-base mb-1">
                    {ann.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed line-clamp-3">
                    {ann.content}
                  </p>
                </motion.div>
              ))
            ) : (
              <EmptyState icon={FiInfo} message="Chưa có thông báo nào" />
            )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
  // #endregion
}
