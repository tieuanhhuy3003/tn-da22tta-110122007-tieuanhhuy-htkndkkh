import React, { useEffect, useState } from 'react';
import AdminLayout from '../components/AdminLayout';
import api from '../services/api';

interface DashboardData {
  totalStudents: number;
  totalCourses: number;
  totalMajors: number;
  totalEnrollments: number;
  topCourses: Array<{ course_id: number; title: string; enrollment_count: number }>;
  topMajors: Array<{ major_id: number; name: string; enrollment_count: number }>;
}

const AdminDashboard: React.FC = () => {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const response = await api.get('/admin/dashboard');
        setDashboard(response.data);
      } catch (error) {
        console.error('Lỗi tải dashboard:', error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (loading) {
    return (
      <AdminLayout>
        <div className="text-center p-12 text-slate-500 font-medium">Đang tải...</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <h2 className="text-2xl font-extrabold text-slate-800 mb-6">Bảng thống kê</h2>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 flex flex-col justify-between space-y-2 hover:shadow-md transition duration-200">
          <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tổng học viên</h5>
          <h2 className="text-3xl font-extrabold text-slate-800">{dashboard?.totalStudents || 0}</h2>
        </div>
        
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 flex flex-col justify-between space-y-2 hover:shadow-md transition duration-200">
          <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tổng khóa học</h5>
          <h2 className="text-3xl font-extrabold text-slate-800">{dashboard?.totalCourses || 0}</h2>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 flex flex-col justify-between space-y-2 hover:shadow-md transition duration-200">
          <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tổng ngành học</h5>
          <h2 className="text-3xl font-extrabold text-slate-800">{dashboard?.totalMajors || 0}</h2>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 flex flex-col justify-between space-y-2 hover:shadow-md transition duration-200">
          <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tổng đăng ký</h5>
          <h2 className="text-3xl font-extrabold text-slate-800">{dashboard?.totalEnrollments || 0}</h2>
        </div>
      </div>

      {/* Top Courses and Majors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Top Courses */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="bg-slate-950 px-6 py-4">
            <h5 className="text-sm font-bold text-white mb-0">Top 5 khóa học phổ biến</h5>
          </div>
          <div className="p-6">
            {dashboard?.topCourses && dashboard.topCourses.length > 0 ? (
              <ul className="space-y-4 list-none p-0 m-0">
                {dashboard.topCourses.map((course, idx) => (
                  <li key={course.course_id} className="flex items-start gap-3 pb-3 border-b border-slate-100 last:border-0 last:pb-0 last:mb-0">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold bg-accent/10 text-accent shrink-0">
                      {idx + 1}
                    </span>
                    <div className="space-y-0.5">
                      <h6 className="text-sm font-semibold text-slate-800 leading-tight">{course.title}</h6>
                      <small className="text-xs text-slate-500">{course.enrollment_count} học viên</small>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-slate-400 text-xs italic">Chưa có dữ liệu</p>
            )}
          </div>
        </div>

        {/* Top Majors */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="bg-slate-950 px-6 py-4">
            <h5 className="text-sm font-bold text-white mb-0">Top 5 ngành học phổ biến</h5>
          </div>
          <div className="p-6">
            {dashboard?.topMajors && dashboard.topMajors.length > 0 ? (
              <ul className="space-y-4 list-none p-0 m-0">
                {dashboard.topMajors.map((major, idx) => (
                  <li key={major.major_id} className="flex items-start gap-3 pb-3 border-b border-slate-100 last:border-0 last:pb-0 last:mb-0">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 shrink-0">
                      {idx + 1}
                    </span>
                    <div className="space-y-0.5">
                      <h6 className="text-sm font-semibold text-slate-800 leading-tight">{major.name}</h6>
                      <small className="text-xs text-slate-500">{major.enrollment_count} lượt đăng ký</small>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-slate-400 text-xs italic">Chưa có dữ liệu</p>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
