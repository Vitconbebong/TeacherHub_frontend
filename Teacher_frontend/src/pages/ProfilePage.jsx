import { useState, useEffect } from "react";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import {
  FiUser,
  FiMail,
  FiPhone,
  FiLock,
  FiSave,
  FiShield,
  FiCheck,
} from "react-icons/fi";
import { Input } from "../components/ui/Input";
import { Button } from "../components/ui/Button";
import {
  getMyProfile,
  updateMyProfile,
  changePassword,
} from "../services/profileService";

export default function ProfilePage() {
  // -----------------------------
  // State Management
  // -----------------------------
  const [profile, setProfile] = useState({
    fullName: "",
    email: "",
    phone: "",
    teacherGroupId: "",
    subjectIds: [],
  });
  const [passData, setPassData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingPass, setLoadingPass] = useState(false);
  const [userRole, setUserRole] = useState("");
  const [isLoadingData, setIsLoadingData] = useState(true);

  // -----------------------------
  // Effects: Load Data
  // -----------------------------
  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem("token");
      let currentRole = "Student";

      // 1. Giải mã token lấy Role
      if (token) {
        try {
          const base64Url = token.split(".")[1];
          const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
          const payload = JSON.parse(atob(base64));
          currentRole = payload.role || "Student";
          setUserRole(currentRole);
          // eslint-disable-next-line no-unused-vars
        } catch (e) {
          setUserRole("Student");
        }
      }

      // 2. Chỉ load profile nếu là Teacher/Admin
      if (token && (currentRole === "Teacher" || currentRole === "Admin")) {
        try {
          const data = await getMyProfile();
          setProfile({
            fullName: data.fullName || data.FullName || "",
            email: data.email || data.Email || "",
            phone: data.phone || data.Phone || "",
          });
        } catch (err) {
          console.error("Lỗi tải thông tin:", err);
        }
      }

      // Delay giả lập để UI mượt hơn
      setTimeout(() => setIsLoadingData(false), 300);
    };

    fetchData();
  }, []);

  // -----------------------------
  // Handlers
  // -----------------------------
  const handleUpdateInfo = async (e) => {
    e.preventDefault();
    setLoadingProfile(true);
    try {
      await updateMyProfile(profile);
      alert("Cập nhật thông tin thành công!");
    } catch (err) {
      alert("Lỗi: " + err.message);
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleChangePass = async (e) => {
    e.preventDefault();
    if (passData.newPassword !== passData.confirmPassword) {
      alert("Mật khẩu xác nhận không khớp!");
      return;
    }
    setLoadingPass(true);
    try {
      await changePassword(passData.oldPassword, passData.newPassword);
      alert("Đổi mật khẩu thành công!");
      setPassData({ oldPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      alert("Lỗi: " + err.message);
    } finally {
      setLoadingPass(false);
    }
  };

  const isParent = userRole === "Student";

  // -----------------------------
  // Render
  // -----------------------------
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-5xl mx-auto space-y-8 pb-10"
    >
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-3">
          <span
            className={`p-2 rounded-lg ${
              isParent
                ? "bg-green-100 dark:bg-green-900/30 text-green-600"
                : "bg-blue-100 dark:bg-blue-900/30 text-blue-600"
            }`}
          >
            {isParent ? <FiShield size={24} /> : <FiUser size={24} />}
          </span>
          {isParent ? "Bảo mật Tài khoản" : "Hồ sơ Cá nhân"}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 ml-1">
          {isParent
            ? "Đổi mật khẩu để bảo vệ tài khoản của bạn"
            : "Quản lý thông tin cá nhân và bảo mật tài khoản"}
        </p>
      </div>

      {isLoadingData ? (
        // Skeleton Loading
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-pulse">
          <div className="h-64 bg-gray-200 dark:bg-zinc-800 rounded-2xl"></div>
          <div className="h-64 bg-gray-200 dark:bg-zinc-800 rounded-2xl"></div>
        </div>
      ) : (
        <div
          className={
            isParent
              ? "max-w-xl mx-auto"
              : "grid grid-cols-1 lg:grid-cols-2 gap-8"
          }
        >
          {/* CỘT 1: THÔNG TIN CHUNG (ẨN NẾU LÀ PHỤ HUYNH) */}
          {!isParent && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white dark:bg-zinc-900 p-6 sm:p-8 rounded-2xl shadow-sm border border-gray-200 dark:border-zinc-800 h-fit"
            >
              <h2 className="text-lg font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2 pb-4 border-b border-gray-100 dark:border-zinc-800">
                <FiUser className="text-blue-500" /> Thông tin chung (không
                chỉnh được)
              </h2>

              <form onSubmit={handleUpdateInfo} className="space-y-5">
                <div className="relative group">
                  <FiUser className="absolute top-[42px] left-4 text-gray-400 z-10" />
                  <Input
                    label="Họ và tên"
                    value={profile.fullName}
                    onChange={(e) =>
                      setProfile({ ...profile, fullName: e.target.value })
                    }
                    style={{ paddingLeft: "3rem" }}
                    required
                    placeholder="Nhập họ tên..."
                  />
                </div>

                <div className="relative group">
                  <FiMail className="absolute top-[42px] left-4 text-gray-400 z-10" />
                  <Input
                    label="Email"
                    type="email"
                    value={profile.email}
                    onChange={(e) =>
                      setProfile({ ...profile, email: e.target.value })
                    }
                    style={{ paddingLeft: "3rem" }}
                    placeholder="example@email.com"
                  />
                </div>

                <div className="relative group">
                  <FiPhone className="absolute top-[42px] left-4 text-gray-400 z-10" />
                  <Input
                    label="Số điện thoại"
                    value={profile.phone}
                    onChange={(e) =>
                      setProfile({ ...profile, phone: e.target.value })
                    }
                    style={{ paddingLeft: "3rem" }}
                    placeholder="09xx..."
                  />
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    isLoading={loadingProfile}
                    className="w-full"
                  >
                    <FiSave className="mr-2" /> Lưu Thay Đổi
                  </Button>
                </div>
              </form>
            </motion.div>
          )}

          {/* CỘT 2: ĐỔI MẬT KHẨU */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-zinc-900 p-6 sm:p-8 rounded-2xl shadow-sm border border-gray-200 dark:border-zinc-800 h-fit"
          >
            <h2 className="text-lg font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2 pb-4 border-b border-gray-100 dark:border-zinc-800">
              <FiShield className="text-green-500" /> Đổi Mật Khẩu
            </h2>

            <form onSubmit={handleChangePass} className="space-y-5">
              <div className="relative group">
                <FiLock className="absolute top-[42px] left-4 text-gray-400 z-10" />
                <Input
                  label="Mật khẩu hiện tại"
                  type="password"
                  value={passData.oldPassword}
                  onChange={(e) =>
                    setPassData({ ...passData, oldPassword: e.target.value })
                  }
                  style={{ paddingLeft: "3rem" }}
                  required
                  placeholder="••••••••"
                />
              </div>

              <div className="relative group">
                <FiCheck className="absolute top-[42px] left-4 text-gray-400 z-10" />
                <Input
                  label="Mật khẩu mới"
                  type="password"
                  value={passData.newPassword}
                  onChange={(e) =>
                    setPassData({ ...passData, newPassword: e.target.value })
                  }
                  style={{ paddingLeft: "3rem" }}
                  required
                  placeholder="••••••••"
                />
              </div>

              <div className="relative group">
                <FiCheck className="absolute top-[42px] left-4 text-gray-400 z-10" />
                <Input
                  label="Nhập lại mật khẩu mới"
                  type="password"
                  value={passData.confirmPassword}
                  onChange={(e) =>
                    setPassData({
                      ...passData,
                      confirmPassword: e.target.value,
                    })
                  }
                  style={{ paddingLeft: "3rem" }}
                  required
                  placeholder="••••••••"
                />
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  isLoading={loadingPass}
                  className="w-full bg-green-600 hover:bg-green-700 focus:ring-green-500/20"
                >
                  <FiShield className="mr-2" /> Xác nhận Đổi
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
