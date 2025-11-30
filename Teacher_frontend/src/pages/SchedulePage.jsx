// eslint-disable-next-line no-unused-vars
import { useState, useEffect, useRef } from "react";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import {
  FiPlus,
  FiSearch,
  FiChevronLeft,
  FiChevronRight,
  FiRefreshCw,
  FiCheck,
  FiX,
  FiClock,
  FiMapPin,
  FiCalendar,
  FiGrid,
  FiFilter,
} from "react-icons/fi";
import { Button } from "../components/ui/Button";
import { AddScheduleModal } from "../components/modals/AddScheduleModal";
import { DayScheduleModal } from "../components/modals/DayScheduleModal";
import {
  getMySchedules,
  createSchedule,
  deleteSchedule,
  updateWorkSchedule,
} from "../services/scheduleService";
import { getClasses } from "../services/classService";

// #region Constants & Helpers

const PIXELS_PER_HOUR = 60;
const SNAP_MINUTES = 15;

const CLASS_COLORS = [
  {
    bg: "bg-blue-100 dark:bg-blue-900/40",
    text: "text-blue-700 dark:text-blue-200",
    border: "border-blue-200 dark:border-blue-800",
  },
  {
    bg: "bg-green-100 dark:bg-green-900/40",
    text: "text-green-700 dark:text-green-200",
    border: "border-green-200 dark:border-green-800",
  },
  {
    bg: "bg-purple-100 dark:bg-purple-900/40",
    text: "text-purple-700 dark:text-purple-200",
    border: "border-purple-200 dark:border-purple-800",
  },
  {
    bg: "bg-orange-100 dark:bg-orange-900/40",
    text: "text-orange-700 dark:text-orange-200",
    border: "border-orange-200 dark:border-orange-800",
  },
  {
    bg: "bg-pink-100 dark:bg-pink-900/40",
    text: "text-pink-700 dark:text-pink-200",
    border: "border-pink-200 dark:border-pink-800",
  },
  {
    bg: "bg-teal-100 dark:bg-teal-900/40",
    text: "text-teal-700 dark:text-teal-200",
    border: "border-teal-200 dark:border-teal-800",
  },
  {
    bg: "bg-indigo-100 dark:bg-indigo-900/40",
    text: "text-indigo-700 dark:text-indigo-200",
    border: "border-indigo-200 dark:border-indigo-800",
  },
];

/**
 * Generates a consistent color based on the Class ID string.
 */
const getClassStyle = (classId) => {
  if (!classId) return CLASS_COLORS[0];
  let hash = 0;
  for (let i = 0; i < classId.length; i++)
    hash = classId.charCodeAt(i) + ((hash << 5) - hash);
  return CLASS_COLORS[Math.abs(hash) % CLASS_COLORS.length];
};

// #endregion

export default function SchedulePage() {
  // #region State Management

  // Data State
  const [schedules, setSchedules] = useState([]);
  // eslint-disable-next-line no-unused-vars
  const [classesMap, setClassesMap] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState("");

  // Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDayModalOpen, setIsDayModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedDaySchedules, setSelectedDaySchedules] = useState([]);

  // View & Filter State
  const [viewMode, setViewMode] = useState("week"); // 'week' | 'month'
  const [currentDate, setCurrentDate] = useState(new Date());
  const [searchTerm, setSearchTerm] = useState("");

  // Drag & Resize State
  const [draggedSchedule, setDraggedSchedule] = useState(null);
  const [resizingSchedule, setResizingSchedule] = useState(null);

  // #endregion

  // #region Effects: Data Fetching

  useEffect(() => {
    // 1. Decode Token to get Role
    const token = localStorage.getItem("token");
    let role = "Student";
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        role = payload.role || "Student";
        setUserRole(role);
        // eslint-disable-next-line no-unused-vars
      } catch (e) {
        setUserRole("Student");
      }
    }

    // 2. Fetch Data
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const promises = [getMySchedules()];

        // Fetch classes only if Teacher/Admin
        if (role === "Teacher" || role === "Admin") {
          promises.push(getClasses());
        }

        const [scheduleData, classData] = await Promise.all(promises);

        // Map Class ID to Name
        const map = {};
        if (classData) {
          classData.forEach((c) => (map[c.id] = c.name));
        }
        setClassesMap(map);

        // Enrich schedule data with class names
        const enrichedSchedules = scheduleData.map((s) => {
          const targets = s.targets || s.Targets || [];
          const classTarget = targets.find(
            (t) => (t.type || t.Type) === "ClassRoom"
          );
          const clsId = classTarget?.targetId || classTarget?.TargetId;

          return {
            ...s,
            className: map[clsId] || "Lớp học",
            classId: clsId,
          };
        });
        setSchedules(enrichedSchedules);
      } catch (err) {
        console.error("Failed to load schedule data:", err);
      } finally {
        setTimeout(() => setIsLoading(false), 300);
      }
    };

    fetchData();
  }, []);

  // #endregion

  // #region Logic: Permissions & Date Helpers

  const canEdit = userRole === "Teacher" || userRole === "Admin";

  const handleNavigate = (direction) => {
    const newDate = new Date(currentDate);
    if (viewMode === "month") newDate.setMonth(newDate.getMonth() + direction);
    else newDate.setDate(newDate.getDate() + direction * 7);
    setCurrentDate(newDate);
  };

  const handleToday = () => setCurrentDate(new Date());

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    let firstDayOfWeek = new Date(year, month, 1).getDay();
    // Adjust for Monday start (0=Sun -> 6, 1=Mon -> 0)
    const startOffset = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
    return { daysInMonth, startOffset };
  };

  const getWeekDays = (baseDate) => {
    const date = new Date(baseDate);
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
    const monday = new Date(date.setDate(diff));
    const week = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      week.push(d);
    }
    return week;
  };

  const filteredSchedules = schedules.filter(
    (s) =>
      s.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.className.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getSchedulesForDate = (dateInput) => {
    return filteredSchedules
      .filter((s) => {
        const sDate = new Date(s.startTime || s.StartTime);
        return (
          sDate.getDate() === dateInput.getDate() &&
          sDate.getMonth() === dateInput.getMonth() &&
          sDate.getFullYear() === dateInput.getFullYear()
        );
      })
      .sort(
        (a, b) =>
          new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
      );
  };

  // #endregion

  // #region Handlers: Drag & Drop

  const handleDragStart = (e, schedule) => {
    if (!canEdit) return;
    setDraggedSchedule(schedule);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", JSON.stringify(schedule));
  };

  const handleDragOver = (e) => {
    if (!canEdit) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = async (e, targetDate) => {
    e.preventDefault();
    if (!draggedSchedule || !canEdit) return;

    const originalStart = new Date(
      draggedSchedule.startTime || draggedSchedule.StartTime
    );
    const originalEnd = new Date(
      draggedSchedule.endTime || draggedSchedule.EndTime
    );
    const duration = originalEnd.getTime() - originalStart.getTime();

    // Set new date but keep original time
    const newStart = new Date(targetDate);
    newStart.setHours(originalStart.getHours(), originalStart.getMinutes(), 0);
    const newEnd = new Date(newStart.getTime() + duration);

    // Optimistic Update
    const updatedList = schedules.map((s) => {
      if ((s.id || s.Id) === (draggedSchedule.id || draggedSchedule.Id)) {
        return {
          ...s,
          startTime: newStart.toISOString(),
          endTime: newEnd.toISOString(),
        };
      }
      return s;
    });
    setSchedules(updatedList);

    // API Call
    try {
      await updateWorkSchedule(draggedSchedule.id || draggedSchedule.Id, {
        startTime: newStart.toISOString(),
        endTime: newEnd.toISOString(),
      });
    } catch (err) {
      alert("Lỗi cập nhật lịch: " + err.message);
      // Revert if failed (optional: fetch data again)
    }
    setDraggedSchedule(null);
  };

  // #endregion

  // #region Handlers: Resize Logic

  const handleResizeStart = (e, schedule, direction) => {
    if (!canEdit) return;
    e.preventDefault();
    e.stopPropagation();

    const startY = e.clientY;
    const originalStart = new Date(schedule.startTime || schedule.StartTime);
    const originalEnd = new Date(schedule.endTime || schedule.EndTime);

    const startMinutesTotal =
      originalStart.getHours() * 60 + originalStart.getMinutes();
    const endMinutesTotal =
      originalEnd.getHours() * 60 + originalEnd.getMinutes();
    const durationMinutes = endMinutesTotal - startMinutesTotal;

    setResizingSchedule({
      id: schedule.id || schedule.Id,
      newStartMinutes: startMinutesTotal,
      newDuration: durationMinutes,
      direction: direction,
    });

    const onMouseMove = (moveEvent) => {
      const deltaY = moveEvent.clientY - startY;
      // Calculate minutes based on pixels dragged
      const deltaMinutes = Math.round(deltaY / (60 / PIXELS_PER_HOUR));
      const snappedDelta =
        Math.round(deltaMinutes / SNAP_MINUTES) * SNAP_MINUTES;

      if (direction === "bottom") {
        let newDuration = durationMinutes + snappedDelta;
        if (newDuration < 15) newDuration = 15; // Min 15 mins
        setResizingSchedule((prev) => ({ ...prev, newDuration }));
      } else {
        // Resize from top (change start time)
        let newStart = startMinutesTotal + snappedDelta;
        let newDuration = durationMinutes - snappedDelta;
        if (newDuration < 15) {
          newStart = endMinutesTotal - 15;
          newDuration = 15;
        }
        setResizingSchedule((prev) => ({
          ...prev,
          newStartMinutes: newStart,
          newDuration,
        }));
      }
    };

    const onMouseUp = async () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);

      setResizingSchedule((current) => {
        if (!current) return null;

        // Calculate final Date objects
        const newStartTime = new Date(originalStart);
        newStartTime.setHours(
          Math.floor(current.newStartMinutes / 60),
          current.newStartMinutes % 60,
          0
        );
        const newEndTime = new Date(
          newStartTime.getTime() + current.newDuration * 60000
        );

        // Optimistic Update
        const updatedList = schedules.map((s) => {
          if ((s.id || s.Id) === (schedule.id || schedule.Id)) {
            return {
              ...s,
              startTime: newStartTime.toISOString(),
              endTime: newEndTime.toISOString(),
            };
          }
          return s;
        });
        setSchedules(updatedList);

        // API Call
        updateWorkSchedule(schedule.id || schedule.Id, {
          startTime: newStartTime.toISOString(),
          endTime: newEndTime.toISOString(),
        }).catch((err) => {
          alert("Lỗi resize: " + err.message);
        });

        return null;
      });
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  };

  // #endregion

  // #region Handlers: CRUD & Modals

  const handleDateClick = (date) => {
    const dailySchedules = getSchedulesForDate(date);
    setSelectedDate(date);
    setSelectedDaySchedules(dailySchedules);
    setIsDayModalOpen(true);
  };

  const handleEventClick = (e, item) => {
    if (resizingSchedule) return;
    e.stopPropagation();
    handleDateClick(new Date(item.startTime || item.StartTime));
  };

  const handleAddSchedule = async (payload) => {
    try {
      await createSchedule(payload);
      // Reload page data to reflect changes (recurrence rules etc)
      window.location.reload();
    } catch (err) {
      alert("Lỗi: " + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Xóa lịch này?")) return;
    try {
      await deleteSchedule(id);
      setSchedules((prev) => prev.filter((s) => (s.id || s.Id) !== id));
      setSelectedDaySchedules((prev) =>
        prev.filter((s) => (s.id || s.Id) !== id)
      );
    } catch (err) {
      alert("Lỗi xóa: " + err.message);
    }
  };

  // #endregion

  // #region Render: Components

  const renderSchedulePill = (s, idx) => {
    const status = s.status || s.Status || "Scheduled";
    const isCanceled = status === "Canceled";
    const isCompleted = status === "Completed";

    let style = getClassStyle(s.classId);
    if (isCompleted)
      style = {
        bg: "bg-green-100 dark:bg-green-900/40",
        text: "text-green-700 dark:text-green-200",
        border: "border-green-200 dark:border-green-800",
      };
    if (isCanceled)
      style = {
        bg: "bg-red-50 dark:bg-red-900/20",
        text: "text-red-600 dark:text-red-400 line-through opacity-70",
        border: "border-red-100 dark:border-red-800",
      };

    const timeStr = new Date(s.startTime || s.StartTime).toLocaleTimeString(
      "vi-VN",
      { hour: "2-digit", minute: "2-digit" }
    );

    return (
      <motion.div
        key={idx}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        draggable={canEdit}
        onDragStart={canEdit ? (e) => handleDragStart(e, s) : undefined}
        className={`text-[10px] px-1.5 py-0.5 rounded border ${style.bg} ${
          style.text
        } ${style.border} truncate flex items-center gap-1 mb-1 ${
          canEdit ? "cursor-move" : ""
        }`}
      >
        {isCompleted && <FiCheck size={8} />} {isCanceled && <FiX size={8} />}{" "}
        <span className="font-bold">{timeStr}</span> <span>{s.className}</span>
      </motion.div>
    );
  };

  const renderWeekView = () => {
    const weekDays = getWeekDays(currentDate);
    const startHour = 7;
    const endHour = 22;
    const hours = Array.from(
      { length: endHour - startHour + 1 },
      (_, i) => i + startHour
    );
    const totalHeight = hours.length * 60; // 60px per hour

    return (
      <div className="flex flex-col bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-b-xl overflow-hidden h-[600px]">
        {/* Header Days */}
        <div className="overflow-x-auto custom-scrollbar bg-gray-50 dark:bg-zinc-800/50">
          <div className="grid grid-cols-8 border-b border-gray-200 dark:border-zinc-800 pr-[6px] min-w-[800px]">
            <div className="border-r border-gray-200 dark:border-zinc-800 sticky left-0 bg-gray-50 dark:bg-zinc-800/50 z-10"></div>
            {weekDays.map((day, idx) => (
              <div
                key={idx}
                className="py-3 text-center border-r border-gray-200 dark:border-zinc-800 last:border-r-0"
              >
                <div className="text-xs text-gray-500 uppercase font-semibold">
                  {["T2", "T3", "T4", "T5", "T6", "T7", "CN"][idx]}
                </div>
                <div
                  className={`text-lg font-bold mt-1 inline-flex w-8 h-8 items-center justify-center rounded-full transition-colors ${
                    new Date().toDateString() === day.toDateString()
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-500/30"
                      : "text-gray-800 dark:text-white"
                  }`}
                >
                  {day.getDate()}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Scrollable Grid */}
        <div className="flex-1 overflow-auto thin-scrollbar relative">
          <div
            className="grid grid-cols-8 min-w-[800px]"
            style={{ height: `${totalHeight}px` }}
          >
            {/* Time Column (Sticky) */}
            <div className="border-r border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900/50 sticky left-0 z-20">
              {hours.map((h) => (
                <div
                  key={h}
                  className="h-[60px] border-b border-gray-100 dark:border-zinc-800 text-xs text-gray-400 text-right pr-2 pt-2 -mt-2.5"
                >
                  {h}:00
                </div>
              ))}
            </div>

            {/* Days Columns */}
            {weekDays.map((day, colIndex) => {
              const dailySchedules = getSchedulesForDate(day);
              const isToday = new Date().toDateString() === day.toDateString();
              return (
                <div
                  key={colIndex}
                  onDragOver={canEdit ? handleDragOver : undefined}
                  onDrop={canEdit ? (e) => handleDrop(e, day) : undefined}
                  className={`relative border-r border-gray-200 dark:border-zinc-800 last:border-r-0 ${
                    isToday ? "bg-blue-50/30 dark:bg-blue-900/10" : ""
                  }`}
                >
                  {hours.map((h) => (
                    <div
                      key={h}
                      className="h-[60px] border-b border-gray-100 dark:border-zinc-800 pointer-events-none"
                    />
                  ))}

                  {/* Schedule Blocks */}
                  {dailySchedules.map((s, idx) => {
                    const start = new Date(s.startTime || s.StartTime);
                    const end = new Date(s.endTime || s.EndTime);
                    const isResizing =
                      resizingSchedule &&
                      resizingSchedule.id === (s.id || s.Id);

                    const startMinutesTotal = isResizing
                      ? resizingSchedule.newStartMinutes
                      : start.getHours() * 60 + start.getMinutes();
                    const durationMinutes = isResizing
                      ? resizingSchedule.newDuration
                      : (end.getTime() - start.getTime()) / 60000;

                    const startOffsetMinutes = startHour * 60;
                    const topPx = startMinutesTotal - startOffsetMinutes;
                    const heightPx = durationMinutes;

                    let style = getClassStyle(s.classId);
                    const status = s.status || s.Status || "Scheduled";

                    if (status === "Completed")
                      style = {
                        bg: "bg-green-100 dark:bg-green-900",
                        border: "border-green-300",
                        text: "text-green-800 dark:text-green-200",
                      };
                    if (status === "Canceled")
                      style = {
                        bg: "bg-red-100 dark:bg-red-900",
                        border: "border-red-300",
                        text: "text-red-800 dark:text-red-200 opacity-70 line-through",
                      };

                    return (
                      <div
                        key={idx}
                        draggable={canEdit && !isResizing}
                        onDragStart={
                          canEdit ? (e) => handleDragStart(e, s) : undefined
                        }
                        onClick={(e) => handleEventClick(e, s)}
                        className={`absolute left-1 right-1 rounded-md border px-2 py-1 text-xs shadow-sm overflow-hidden group flex flex-col ${
                          style.bg
                        } ${style.border} ${style.text} ${
                          isResizing
                            ? "z-50 shadow-xl opacity-90 select-none"
                            : "z-10"
                        } ${
                          canEdit
                            ? "cursor-grab active:cursor-grabbing"
                            : "cursor-default"
                        } transition-all hover:shadow-md`}
                        style={{
                          top: `${topPx}px`,
                          height: `${heightPx}px`,
                          minHeight: "30px",
                        }}
                      >
                        {canEdit && (
                          <div
                            onMouseDown={(e) => handleResizeStart(e, s, "top")}
                            className="absolute top-0 left-0 right-0 h-2 cursor-ns-resize hover:bg-black/10 z-20"
                          ></div>
                        )}
                        <div className="font-bold flex items-center gap-1 pointer-events-none">
                          {status === "Completed" && <FiCheck size={10} />}
                          {status === "Canceled" && <FiX size={10} />}
                          {s.className}
                        </div>
                        <div className="opacity-90 truncate pointer-events-none">
                          {s.title}
                        </div>
                        <div className="mt-auto text-[10px] opacity-70 font-mono">
                          {start.toLocaleTimeString("vi-VN", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}{" "}
                          -{" "}
                          {end.toLocaleTimeString("vi-VN", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                        {canEdit && (
                          <div
                            onMouseDown={(e) =>
                              handleResizeStart(e, s, "bottom")
                            }
                            className="absolute bottom-0 left-0 right-0 h-2 cursor-ns-resize hover:bg-black/10 z-20 flex justify-center items-end"
                          >
                            <div className="w-4 h-1 bg-black/20 rounded-full mb-0.5"></div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const renderMonthView = () => {
    const { daysInMonth, startOffset } = getDaysInMonth(currentDate);
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    const blanks = Array.from({ length: startOffset }, (_, i) => i);

    return (
      <div className="flex flex-col bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-b-xl overflow-hidden">
        {/* Day Headers - Separated from the content grid to fix the "black gap" issue */}
        <div className="grid grid-cols-7 border-b border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-800/50">
          {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((day) => (
            <div
              key={day}
              className="h-10 flex items-center justify-center text-xs font-semibold text-gray-500 border-r border-gray-200 dark:border-zinc-800 last:border-r-0"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 auto-rows-[120px]">
          {/* Blanks */}
          {blanks.map((_, i) => (
            <div
              key={`blank-${i}`}
              className="border-r border-b border-gray-200 dark:border-zinc-800 bg-gray-50/30 dark:bg-zinc-900/50"
            />
          ))}

          {/* Days */}
          {days.map((day) => {
            const date = new Date(
              currentDate.getFullYear(),
              currentDate.getMonth(),
              day
            );
            const dailySchedules = getSchedulesForDate(date);
            const isToday = new Date().toDateString() === date.toDateString();

            return (
              <div
                key={day}
                onDragOver={canEdit ? handleDragOver : undefined}
                onDrop={canEdit ? (e) => handleDrop(e, date) : undefined}
                onClick={() => handleDateClick(date)}
                className={`relative border-r border-b border-gray-200 dark:border-zinc-800 p-1 transition-colors cursor-pointer hover:bg-blue-50 dark:hover:bg-zinc-800 ${
                  isToday ? "bg-blue-50/30 dark:bg-blue-900/10" : ""
                }`}
              >
                <span
                  className={`text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full mb-1 ${
                    isToday
                      ? "bg-blue-600 text-white shadow-md"
                      : "text-gray-500"
                  }`}
                >
                  {day}
                </span>
                <div className="space-y-1 overflow-hidden h-[80px]">
                  {dailySchedules
                    .slice(0, 3)
                    .map((s, idx) => renderSchedulePill(s, idx))}
                  {dailySchedules.length > 3 && (
                    <div className="text-[10px] text-gray-400 pl-1 font-medium">
                      +{dailySchedules.length - 3} nữa
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // #endregion

  // #region Render: Main Layout

  const weekDays = getWeekDays(currentDate);
  const headerTitle =
    viewMode === "month"
      ? `Tháng ${currentDate.getMonth() + 1}, ${currentDate.getFullYear()}`
      : `Tuần ${weekDays[0].getDate()}/${
          weekDays[0].getMonth() + 1
        } - ${weekDays[6].getDate()}/${weekDays[6].getMonth() + 1}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 max-w-7xl mx-auto pb-10"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
            <span className="p-2 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600">
              <FiCalendar />
            </span>
            Quản lý Lịch dạy
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Xem và sắp xếp thời khóa biểu giảng dạy
          </p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={() => window.location.reload()}
            className="p-2.5 rounded-xl bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-gray-500 hover:text-blue-600 transition-colors shadow-sm"
            title="Làm mới dữ liệu"
          >
            <FiRefreshCw className={isLoading ? "animate-spin" : ""} />
          </button>

          {canEdit && (
            <Button
              onClick={() => setIsAddModalOpen(true)}
              className="shadow-lg shadow-indigo-500/30"
            >
              <FiPlus className="text-lg mr-1" /> <span>Xếp lịch mới</span>
            </Button>
          )}
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white dark:bg-zinc-900 p-3 rounded-t-2xl border border-gray-200 dark:border-zinc-800 border-b-0 flex flex-col xl:flex-row justify-between items-center gap-4 shadow-sm">
        {/* Search */}
        <div className="relative w-full xl:max-w-xs group order-2 xl:order-1">
          <FiSearch className="absolute top-1/2 -translate-y-1/2 left-3 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
          <input
            type="text"
            placeholder="Tìm lớp, tiêu đề..."
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-xl outline-none text-sm dark:text-white focus:ring-2 focus:ring-blue-500/50 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* View Controls - Responsive Layout (Stacked on Mobile, Row on Desktop) */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full xl:w-auto justify-between lg:justify-end order-1 xl:order-2">
          {/* Date Navigation */}
          <div className="flex items-center justify-between w-full sm:w-auto bg-gray-50 dark:bg-zinc-800 p-1 rounded-xl border border-gray-200 dark:border-zinc-700">
            <button
              onClick={handleToday}
              className="px-3 py-1.5 text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-zinc-700 rounded-lg shadow-sm mr-2 transition-all shrink-0"
            >
              Hôm nay
            </button>
            <div className="flex items-center gap-1">
              <button
                onClick={() => handleNavigate(-1)}
                className="p-1.5 hover:bg-white dark:hover:bg-zinc-700 rounded-lg text-gray-500 transition-all"
              >
                <FiChevronLeft size={18} />
              </button>
              <span className="text-sm font-bold text-gray-800 dark:text-white text-center select-none tabular-nums truncate px-2 min-w-[130px] sm:min-w-[150px]">
                {headerTitle}
              </span>
              <button
                onClick={() => handleNavigate(1)}
                className="p-1.5 hover:bg-white dark:hover:bg-zinc-700 rounded-lg text-gray-500 transition-all"
              >
                <FiChevronRight size={18} />
              </button>
            </div>
          </div>

          {/* View Toggle */}
          <div className="flex w-full sm:w-auto bg-gray-100 dark:bg-zinc-800 rounded-xl p-1 border border-gray-200 dark:border-zinc-700">
            <button
              onClick={() => setViewMode("month")}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                viewMode === "month"
                  ? "bg-white dark:bg-zinc-600 text-blue-600 dark:text-blue-400 shadow-sm"
                  : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
            >
              <FiGrid size={16} /> <span>Tháng</span>
            </button>
            <button
              onClick={() => setViewMode("week")}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                viewMode === "week"
                  ? "bg-white dark:bg-zinc-600 text-blue-600 dark:text-blue-400 shadow-sm"
                  : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
            >
              <FiClock size={16} /> <span>Tuần</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="rounded-b-2xl shadow-sm border border-t-0 border-gray-200 dark:border-zinc-800 overflow-hidden bg-white dark:bg-zinc-900">
        <AnimatePresence mode="wait">
          <motion.div
            key={viewMode}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {viewMode === "week" ? renderWeekView() : renderMonthView()}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Modals */}
      <AddScheduleModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddSchedule}
      />

      <DayScheduleModal
        isOpen={isDayModalOpen}
        onClose={() => setIsDayModalOpen(false)}
        date={selectedDate}
        schedules={selectedDaySchedules}
        onDelete={handleDelete}
        onRefresh={() => window.location.reload()}
        readOnly={!canEdit}
      />
    </motion.div>
  );

  // #endregion
}
