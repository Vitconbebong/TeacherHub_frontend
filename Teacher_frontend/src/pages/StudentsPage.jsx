import { useState, useEffect, useMemo } from "react";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FiPlus,
  FiSearch,
  FiEdit2,
  FiTrash2,
  FiRefreshCw,
  FiUser,
  FiPhone,
  FiLayers,
  FiUpload,
  FiKey,
  FiFilter,
  FiUsers,
  FiMoreHorizontal,
  FiShield,
} from "react-icons/fi";
import { Button } from "../components/ui/Button";
import { AddStudentModal } from "../components/modals/AddStudentModal";
import { EditStudentModal } from "../components/modals/EditStudentModal";
import { ImportStudentsModal } from "../components/modals/ImportStudentsModal";
import { ResetPasswordModal } from "../components/modals/ResetPasswordModal";
import { resetStudentPassword } from "../services/studentService";
import { getClasses } from "../services/classService";
import {
  getStudentsByClassId,
  addStudentToClass,
  deleteStudentFromClass,
  updateStudentInClass,
} from "../services/studentService";

export default function StudentsPage() {
  const navigate = useNavigate();
  const location = useLocation();

  // #region State Management

  // Data State
  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [students, setStudents] = useState([]);

  // Loading State
  const [isLoadingClasses, setIsLoadingClasses] = useState(true);
  const [isLoadingStudents, setIsLoadingStudents] = useState(false);

  // Filter State
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("Active");

  // Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  // #endregion

  // #region Effects: Data Fetching

  // 1. Fetch Classes on Mount
  useEffect(() => {
    const fetchClasses = async () => {
      setIsLoadingClasses(true);
      try {
        const data = await getClasses();
        // Sort classes alphabetically
        const sortedData = data.sort((a, b) => a.name.localeCompare(b.name));
        setClasses(sortedData);

        // Handle pre-selection from navigation state
        const preSelectedId = location.state?.preSelectedClassId;
        if (preSelectedId && sortedData.find((c) => c.id === preSelectedId)) {
          setSelectedClassId(preSelectedId);
        } else if (sortedData.length > 0) {
          setSelectedClassId(sortedData[0].id);
        }
      } catch (err) {
        console.error("Failed to load classes:", err);
      } finally {
        setIsLoadingClasses(false);
      }
    };
    fetchClasses();
  }, [location.state]);

  // 2. Fetch Students when Class changes
  const fetchStudents = async (classId) => {
    if (!classId) return setStudents([]);

    setIsLoadingStudents(true);
    try {
      const data = await getStudentsByClassId(classId);
      setStudents(data);
    } catch (err) {
      console.error("Failed to load students:", err);
      setStudents([]);
    } finally {
      // Add small delay for smooth skeleton transition
      setTimeout(() => setIsLoadingStudents(false), 300);
    }
  };

  useEffect(() => {
    fetchStudents(selectedClassId);
  }, [selectedClassId]);

  // #endregion

  // #region Logic: Filtering & Helpers

  const filteredStudents = useMemo(() => {
    if (isLoadingStudents) return [];
    return students.filter((s) => {
      const text =
        `${s.studentFullName} ${s.studentCode} ${s.parentFullName} ${s.parentUsername}`.toLowerCase();
      const matchesSearch = text.includes(searchTerm.toLowerCase());
      const matchesStatus =
        filterStatus === "All" ? true : (s.status || "Active") === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [students, searchTerm, isLoadingStudents, filterStatus]);

  const formatDate = (dateString) => {
    if (!dateString) return "---";
    return new Date(dateString).toLocaleDateString("vi-VN");
  };

  const getStatusBadge = (status) => {
    const isActive = (status || "Active") === "Active";
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
          isActive
            ? "bg-green-50 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800"
            : "bg-red-50 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800"
        }`}
      >
        <span
          className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
            isActive ? "bg-green-500" : "bg-red-500"
          }`}
        ></span>
        {isActive ? "Đang học" : "Đã nghỉ"}
      </span>
    );
  };

  // #endregion

  // #region Handlers: Actions

  const handleAddStudent = async (newData) => {
    try {
      const addedStudent = await addStudentToClass({
        ...newData,
        classRoomId: selectedClassId,
      });
      setStudents((prev) => [...prev, addedStudent]);
      alert(`Đã thêm học sinh: ${addedStudent.studentFullName}`);
    } catch (err) {
      alert(`Lỗi: ${err.message}`);
    }
  };

  const handleUpdateStudent = async (studentId, updateData) => {
    try {
      await updateStudentInClass(selectedClassId, studentId, updateData);
      setStudents((prev) =>
        prev.map((s) => (s.id === studentId ? { ...s, ...updateData } : s))
      );
      // alert("Cập nhật thành công!"); // Optional: Less intrusion
    } catch (err) {
      alert(`Lỗi cập nhật: ${err.message}`);
    }
  };

  const handleDelete = async (studentId, studentName) => {
    if (!window.confirm(`Xóa học sinh "${studentName}" khỏi lớp?`)) return;
    try {
      await deleteStudentFromClass(selectedClassId, studentId);
      setStudents((prev) => prev.filter((s) => s.id !== studentId));
    } catch (err) {
      alert(`Lỗi: ${err.message}`);
    }
  };

  const handleResetPassword = async (newPassword) => {
    try {
      await resetStudentPassword(selectedStudent.id, newPassword);
      alert(
        `Đã đổi mật khẩu thành công!\nMật khẩu mới: ${newPassword || "123456"}`
      );
    } catch (err) {
      alert("Lỗi: " + err.message);
    }
  };

  // Modal Openers
  const openEditModal = (student) => {
    setSelectedStudent(student);
    setIsEditModalOpen(true);
  };

  const openResetModal = (student) => {
    setSelectedStudent(student);
    setIsResetModalOpen(true);
  };

  // #endregion

  // #region Render: Loading Skeletons

  const renderSkeletonRows = () =>
    [...Array(5)].map((_, i) => (
      <tr
        key={i}
        className="animate-pulse border-b border-gray-100 dark:border-zinc-800"
      >
        <td className="p-4">
          <div className="h-4 bg-gray-200 dark:bg-zinc-800 rounded w-12"></div>
        </td>
        <td className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gray-200 dark:bg-zinc-800 rounded-full"></div>
            <div className="h-4 bg-gray-200 dark:bg-zinc-800 rounded w-32"></div>
          </div>
        </td>
        <td className="p-4">
          <div className="h-6 bg-gray-200 dark:bg-zinc-800 rounded-full w-20"></div>
        </td>
        <td className="p-4">
          <div className="h-4 bg-gray-200 dark:bg-zinc-800 rounded w-24"></div>
        </td>
        <td className="p-4">
          <div className="h-4 bg-gray-200 dark:bg-zinc-800 rounded w-28"></div>
        </td>
        <td className="p-4">
          <div className="h-4 bg-gray-200 dark:bg-zinc-800 rounded w-24"></div>
        </td>
        <td className="p-4 text-right">
          <div className="h-8 bg-gray-200 dark:bg-zinc-800 rounded w-24 ml-auto"></div>
        </td>
      </tr>
    ));

  // #endregion

  // #region Render: Main

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 pb-10 max-w-7xl mx-auto"
    >
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-3">
            <span className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg">
              <FiUsers size={24} />
            </span>
            Danh sách Học sinh
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 ml-1">
            Quản lý hồ sơ, thông tin phụ huynh và tài khoản
          </p>
        </div>

        <div className="flex flex-wrap gap-3 w-full lg:w-auto">
          {/* Refresh Button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => fetchStudents(selectedClassId)}
            className="p-3 rounded-xl bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-gray-500 hover:text-blue-600 transition-colors shadow-sm"
            title="Làm mới danh sách"
          >
            <FiRefreshCw
              className={isLoadingStudents ? "animate-spin" : ""}
              size={20}
            />
          </motion.button>

          {/* Import Button */}
          <Button
            variant="outline"
            onClick={() => setIsImportModalOpen(true)}
            disabled={!selectedClassId || isLoadingClasses}
            className="bg-white dark:bg-zinc-900 hover:bg-gray-50 dark:hover:bg-zinc-800"
          >
            <FiUpload className="mr-2" /> Nhập Excel
          </Button>

          {/* Add Button */}
          <Button
            onClick={() => {
              if (classes.length === 0) {
                alert("Vui lòng tạo lớp học trước!");
                return;
              }
              setIsAddModalOpen(true);
            }}
            disabled={isLoadingClasses || classes.length === 0}
            className="shadow-lg shadow-blue-500/30"
          >
            <FiPlus className="mr-2 text-lg" /> Thêm mới
          </Button>
        </div>
      </div>

      {/* Toolbar Section */}
      <div className="bg-white dark:bg-zinc-900 p-4 rounded-2xl shadow-sm border border-gray-200 dark:border-zinc-800 flex flex-col md:flex-row gap-4 items-center">
        {/* Class Selector */}
        <div className="relative w-full md:w-64 group">
          <FiLayers className="absolute top-1/2 -translate-y-1/2 left-3 text-gray-400 group-hover:text-blue-500 transition-colors" />
          <select
            className="w-full pl-10 pr-8 py-2.5 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-gray-800 dark:text-white appearance-none cursor-pointer font-medium"
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            disabled={isLoadingClasses}
          >
            {isLoadingClasses ? (
              <option>Đang tải lớp...</option>
            ) : classes.length > 0 ? (
              classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name}
                </option>
              ))
            ) : (
              <option value="">Chưa có lớp nào</option>
            )}
          </select>
          <div className="absolute top-1/2 -translate-y-1/2 right-3 pointer-events-none text-gray-400 text-xs">
            ▼
          </div>
        </div>

        {/* Status Filter */}
        <div className="relative w-full md:w-48 group">
          <FiFilter className="absolute top-1/2 -translate-y-1/2 left-3 text-gray-400 group-hover:text-blue-500 transition-colors" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full pl-10 pr-8 py-2.5 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/50 text-gray-800 dark:text-white appearance-none cursor-pointer"
          >
            <option value="Active">Đang học</option>
            <option value="Inactive">Đã nghỉ</option>
            <option value="All">Tất cả</option>
          </select>
          <div className="absolute top-1/2 -translate-y-1/2 right-3 pointer-events-none text-gray-400 text-xs">
            ▼
          </div>
        </div>

        {/* Search Input */}
        <div className="relative flex-1 w-full group">
          <FiSearch className="absolute top-1/2 -translate-y-1/2 left-3 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
          <input
            type="text"
            placeholder="Tìm kiếm theo tên, mã HS, phụ huynh..."
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-gray-800 dark:text-white"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-gray-200 dark:border-zinc-800 overflow-hidden min-h-[400px]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50/80 dark:bg-zinc-800/80 border-b border-gray-100 dark:border-zinc-800 text-gray-500 dark:text-gray-400">
              <tr>
                <th className="p-4 font-semibold whitespace-nowrap">Mã HS</th>
                <th className="p-4 font-semibold">Họ tên & Trạng thái</th>
                <th className="p-4 font-semibold">Ngày sinh</th>
                <th className="p-4 font-semibold">Phụ huynh</th>
                <th className="p-4 font-semibold">Tài khoản (SĐT)</th>
                <th className="p-4 font-semibold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-zinc-800">
              {isLoadingStudents ? (
                renderSkeletonRows()
              ) : filteredStudents.length > 0 ? (
                filteredStudents.map((student) => (
                  <motion.tr
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    key={student.id}
                    className="group hover:bg-blue-50/30 dark:hover:bg-blue-900/10 transition-colors"
                  >
                    <td className="p-4 font-mono text-gray-500 text-xs">
                      {student.studentCode || "--"}
                    </td>
                    <td className="p-4">
                      <div
                        className="flex items-center gap-3 cursor-pointer"
                        onClick={() => navigate(`/students/${student.id}`)}
                      >
                        <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-sm shadow-sm group-hover:scale-110 transition-transform">
                          {student.studentFullName.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                            {student.studentFullName}
                          </p>
                          <div className="mt-1">
                            {getStatusBadge(student.status)}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-gray-600 dark:text-gray-400 font-mono text-xs">
                      {formatDate(student.studentDateOfBirth)}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                        <FiShield className="text-green-500" size={14} />
                        <span>{student.parentFullName}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-400 text-xs font-mono border border-gray-200 dark:border-zinc-700">
                        <FiPhone size={12} /> {student.parentUsername}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => openEditModal(student)}
                          className="p-2 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all"
                          title="Sửa thông tin"
                        >
                          <FiEdit2 size={16} />
                        </button>
                        <button
                          onClick={() => openResetModal(student)}
                          className="p-2 rounded-lg text-gray-400 hover:text-yellow-600 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 transition-all"
                          title="Đổi mật khẩu"
                        >
                          <FiKey size={16} />
                        </button>
                        <button
                          onClick={() =>
                            handleDelete(student.id, student.studentFullName)
                          }
                          className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
                          title="Xóa học sinh"
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="p-12 text-center">
                    <div className="flex flex-col items-center justify-center text-gray-400">
                      <div className="w-16 h-16 bg-gray-50 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-3">
                        <FiUsers size={28} className="opacity-50" />
                      </div>
                      <p className="text-gray-600 dark:text-gray-300 font-medium">
                        Không tìm thấy học sinh nào
                      </p>
                      <p className="text-sm mt-1">
                        Thử thay đổi bộ lọc hoặc thêm học sinh mới.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <AddStudentModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddStudent}
      />

      <EditStudentModal
        key={selectedStudent ? selectedStudent.id : "edit-modal"}
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onUpdate={handleUpdateStudent}
        student={selectedStudent}
      />

      <ImportStudentsModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        classId={selectedClassId}
        onImportSuccess={() => fetchStudents(selectedClassId)}
      />

      <ResetPasswordModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        studentName={selectedStudent?.studentFullName}
        onConfirm={handleResetPassword}
      />
    </motion.div>
  );

  // #endregion
}
