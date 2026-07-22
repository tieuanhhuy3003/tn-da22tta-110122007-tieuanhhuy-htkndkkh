import React from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import './styles/modern.css';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import CoursesPage from './pages/CoursesPage';
import CourseDetailPage from './pages/CourseDetailPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import MyLearningPage from './pages/MyLearningPage';
import ProfilePage from './pages/ProfilePage';
import AdminDashboard from './pages/AdminDashboard';
import AdminMajors from './pages/AdminMajors';
import AdminCourses from './pages/AdminCourses';
import AdminStudents from './pages/AdminStudents';
import AdminEnrollments from './pages/AdminEnrollments';
import AdminRatings from './pages/AdminRatings';
import AdminRecommendations from './pages/AdminRecommendations';
import AdminInstructors from './pages/AdminInstructors';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import ScrollToTopButton from './components/ScrollToTopButton';

const AppContent: React.FC = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <>
      {!isAdminRoute && <Navbar />}
      {isAdminRoute ? (
        <Routes>
          {/* Admin Routes – full-width, no container wrapper */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly staffAllowed>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/majors"
            element={
              <ProtectedRoute adminOnly staffAllowed>
                <AdminMajors />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/courses"
            element={
              <ProtectedRoute adminOnly staffAllowed>
                <AdminCourses />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/students"
            element={
              <ProtectedRoute adminOnly staffAllowed>
                <AdminStudents />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/enrollments"
            element={
              <ProtectedRoute adminOnly staffAllowed>
                <AdminEnrollments />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/ratings"
            element={
              <ProtectedRoute adminOnly staffAllowed>
                <AdminRatings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/instructors"
            element={
              <ProtectedRoute adminOnly staffAllowed>
                <AdminInstructors />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/recommendations"
            element={
              <ProtectedRoute adminOnly>
                <AdminRecommendations />
              </ProtectedRoute>
            }
          />
        </Routes>
      ) : (
        <div className="w-full max-w-7xl mx-auto px-4 py-6">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/courses" element={<CoursesPage />} />
            <Route path="/courses/:id" element={<CourseDetailPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/my-learning"
              element={
                <ProtectedRoute>
                  <MyLearningPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
          </Routes>
        </div>
      )}
      <ScrollToTopButton />
    </>
  );
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
