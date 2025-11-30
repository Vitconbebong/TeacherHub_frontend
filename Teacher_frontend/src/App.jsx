import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import MainLayout from "./components/layout/MainLayout";
import StudentsPage from "./pages/StudentsPage";
import ClassesPage from "./pages/ClassesPage";
import StudentDetailsPage from "./pages/StudentDetailsPage";
import SchedulePage from "./pages/SchedulePage";
import ChatPage from "./pages/ChatPage";
import ProfilePage from "./pages/ProfilePage";
import AnnouncementsPage from "./pages/AnnouncementsPage";
import StudentDashboardPage from "./pages/StudentDashboardPage";
import MyScoresPage from "./pages/MyScoresPage";

// #region Helper Components

/**
 * Higher-order component to protect routes.
 * Redirects to /login if no valid token is found in localStorage.
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to render if authenticated
 */
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

/**
 * Decodes the JWT token to retrieve the user's role.
 * @returns {string} The user role (e.g., "Teacher", "Student") or empty string if invalid.
 */
const getUserRole = () => {
  const token = localStorage.getItem("token");
  if (!token) return "";
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    const payload = JSON.parse(jsonPayload);
    return payload.role;
    // eslint-disable-next-line no-unused-vars
  } catch (e) {
    return "";
  }
};

/**
 * Wrapper component to determine which dashboard to display based on user role.
 * Renders StudentDashboardPage for "Student" role, otherwise DashboardPage (Teacher/Admin).
 */
const DashboardWrapper = () => {
  const role = getUserRole();

  if (role === "Student") {
    return <StudentDashboardPage />;
  }
  return <DashboardPage />;
};

// #endregion

// #region Main App Component

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />

        {/* Protected Routes (Require Authentication) */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          {/* Dashboard Route (Context-aware based on Role) */}
          <Route index element={<DashboardWrapper />} />

          {/* Teacher/Admin Routes */}
          <Route path="students" element={<StudentsPage />} />
          <Route path="classes" element={<ClassesPage />} />
          <Route path="students/:studentId" element={<StudentDetailsPage />} />
          <Route path="schedule" element={<SchedulePage />} />
          <Route path="announcements" element={<AnnouncementsPage />} />

          {/* Student/Parent Specific Routes */}
          <Route path="my-scores" element={<MyScoresPage />} />

          {/* Shared Routes */}
          <Route path="chat" element={<ChatPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;

// #endregion
