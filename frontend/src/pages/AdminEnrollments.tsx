import React, { useEffect, useState } from 'react';
import AdminLayout from '../components/AdminLayout';
import api from '../services/api';

interface Enrollment {
  enrollment_id: number;
  user_id: number;
  course_id: number;
  full_name: string;
  email: string;
  course_title: string;
  major_name: string;
  status: string;
  enrolled_at: string;
}

interface Course {
  course_id: number;
  title: string;
}

const AdminEnrollments: React.FC = () => {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCourse, setFilterCourse] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    loadCourses();
    loadEnrollments();
  }, []);

  const loadCourses = async () => {
    try {
      const response = await api.get('/admin/courses');
      setCourses(response.data);
    } catch (error) {
      console.error('Lỗi tải danh sách khóa học');
    }
  };

  const loadEnrollments = async (courseId?: string, statusVal?: string) => {
    try {
      setLoading(true);
      const response = await api.get('/admin/enrollments', {
        params: {
          search: search || undefined,
          course_id: courseId !== undefined ? (courseId || undefined) : (filterCourse || undefined),
          status: statusVal !== undefined ? (statusVal || undefined) : (filterStatus || undefined)
        }
      });
      setEnrollments(response.data);
    } catch (error) {
      alert('Lỗi tải danh sách đăng ký');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (enrollmentId: number, newStatus: string) => {
    try {
      await api.put(`/admin/enrollments/${enrollmentId}/status`, { status: newStatus });
      alert('Cập nhật trạng thái thành công');
      loadEnrollments();
    } catch (error) {
      alert('Lỗi cập nhật trạng thái');
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'chờ_xác_nhận':
        return (
          <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
            Chờ xác nhận
          </span>
        );
      case 'đã_đăng_ký':
        return (
          <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-850">
            Đã đăng ký
          </span>
        );
      case 'từ_chối':
        return (
          <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800">
            Từ chối
          </span>
        );
      default:
        return (
          <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-500">
            —
          </span>
        );
    }
  };

  return (
    <AdminLayout>
      <div className="mb-6">
        <h2 className="text-2xl font-extrabold text-slate-800">Quản lý đăng ký khóa học</h2>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div>
          <input
            type="text"
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent bg-white transition duration-200"
            placeholder="Tìm kiếm học viên..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyUp={() => loadEnrollments()}
          />
        </div>
        <div>
          <select
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent bg-white transition duration-200"
            value={filterCourse}
            onChange={(e) => {
              const val = e.target.value;
              setFilterCourse(val);
              loadEnrollments(val, undefined);
            }}
          >
            <option value="">Tất cả khóa học</option>
            {courses.map((course) => (
              <option key={course.course_id} value={course.course_id}>
                {course.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <select
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent bg-white transition duration-200"
            value={filterStatus}
            onChange={(e) => {
              const val = e.target.value;
              setFilterStatus(val);
              loadEnrollments(undefined, val);
            }}
          >
            <option value="">Tất cả trạng thái</option>
            <option value="chờ_xác_nhận">Chờ xác nhận</option>
            <option value="đã_đăng_ký">Đã đăng ký</option>
            <option value="từ_chối">Từ chối</option>
          </select>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-center p-12 text-slate-500 font-medium">Đang tải...</div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider">Học viên</th>
                  <th className="px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider">Email</th>
                  <th className="px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider">Khóa học</th>
                  <th className="px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider">Ngành</th>
                  <th className="px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider">Ngày đăng ký</th>
                  <th className="px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider">Trạng thái</th>
                  <th className="px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150">
                {enrollments.length > 0 ? (
                  enrollments.map((enrollment) => (
                    <tr key={enrollment.enrollment_id} className="hover:bg-slate-50/50 transition">
                      <td className="px-6 py-4">
                        <strong className="text-slate-800 font-semibold">{enrollment.full_name}</strong>
                      </td>
                      <td className="px-6 py-4 text-slate-500">{enrollment.email}</td>
                      <td className="px-6 py-4 text-slate-800 font-medium">{enrollment.course_title}</td>
                      <td className="px-6 py-4 text-slate-500">{enrollment.major_name}</td>
                      <td className="px-6 py-4 text-slate-500 text-xs">{formatDate(enrollment.enrolled_at)}</td>
                      <td className="px-6 py-4">{getStatusBadge(enrollment.status)}</td>
                      <td className="px-6 py-4 text-right">
                        <select
                          className="px-2 py-1.5 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-accent bg-white cursor-pointer"
                          value={enrollment.status}
                          onChange={(e) => handleStatusChange(enrollment.enrollment_id, e.target.value)}
                        >
                          <option value="chờ_xác_nhận">Chờ xác nhận</option>
                          <option value="đã_đăng_ký">Đã đăng ký</option>
                          <option value="từ_chối">Từ chối</option>
                        </select>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="text-center text-slate-400 p-8 italic">
                      Chưa có đăng ký nào
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminEnrollments;
