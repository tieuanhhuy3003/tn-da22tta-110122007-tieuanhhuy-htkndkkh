import React, { useEffect, useState } from 'react';
import AdminLayout from '../components/AdminLayout';
import api from '../services/api';

interface User {
  user_id: number;
  full_name: string;
  email: string;
  phone_number: string;
  created_at: string;
  role: string;
  status: string;
}

const AdminStudents: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/users', {
        params: { search: search || undefined }
      });
      setUsers(response.data);
    } catch (error) {
      alert('Lỗi tải danh sách học viên');
    } finally {
      setLoading(false);
    }
  };

  const handleLockUser = async (userId: number) => {
    if (!window.confirm('Khóa tài khoản học viên này?')) return;
    try {
      await api.put(`/admin/users/${userId}/lock`);
      alert('Khóa tài khoản thành công');
      loadUsers();
    } catch (error) {
      alert('Lỗi khóa tài khoản');
    }
  };

  const handleUnlockUser = async (userId: number) => {
    if (!window.confirm('Mở khóa tài khoản học viên này?')) return;
    try {
      await api.put(`/admin/users/${userId}/unlock`);
      alert('Mở khóa tài khoản thành công');
      loadUsers();
    } catch (error) {
      alert('Lỗi mở khóa tài khoản');
    }
  };

  const handleDeleteUser = async (userId: number) => {
    if (!window.confirm('Xóa tài khoản học viên này? Hành động này không thể hoàn tác!')) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      alert('Xóa tài khoản thành công');
      loadUsers();
    } catch (error) {
      alert('Lỗi xóa tài khoản');
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('vi-VN');
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return (
          <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
            Hoạt động
          </span>
        );
      case 'locked':
        return (
          <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800">
            Bị khóa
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
        <h2 className="text-2xl font-extrabold text-slate-800">Quản lý học viên</h2>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <input
          type="text"
          className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent bg-white transition duration-200"
          placeholder="Tìm kiếm theo họ tên hoặc email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyUp={() => loadUsers()}
        />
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
                  <th className="px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider">Họ tên</th>
                  <th className="px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider">Email</th>
                  <th className="px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider">Điện thoại</th>
                  <th className="px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider">Ngày đăng ký</th>
                  <th className="px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider">Trạng thái</th>
                  <th className="px-6 py-4 text-xs font-extrabold text-slate-500 uppercase tracking-wider text-right">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150">
                {users.length > 0 ? (
                  users.map((user) => (
                    <tr key={user.user_id} className="hover:bg-slate-50/50 transition">
                      <td className="px-6 py-4">
                        <strong className="text-slate-800 font-semibold">{user.full_name}</strong>
                      </td>
                      <td className="px-6 py-4 text-slate-500">{user.email}</td>
                      <td className="px-6 py-4 text-slate-500">{user.phone_number || '—'}</td>
                      <td className="px-6 py-4 text-slate-500">{formatDate(user.created_at)}</td>
                      <td className="px-6 py-4">{getStatusBadge(user.status)}</td>
                      <td className="px-6 py-4 text-right space-x-2">
                        {user.status === 'active' ? (
                          <button
                            className="inline-flex px-2.5 py-1 text-xs font-bold bg-amber-50 hover:bg-amber-500 text-amber-700 hover:text-white rounded-lg transition cursor-pointer"
                            onClick={() => handleLockUser(user.user_id)}
                            title="Khóa tài khoản"
                          >
                            Khóa
                          </button>
                        ) : (
                          <button
                            className="inline-flex px-2.5 py-1 text-xs font-bold bg-accent/10 hover:bg-accent text-accent hover:text-white rounded-lg transition cursor-pointer"
                            onClick={() => handleUnlockUser(user.user_id)}
                            title="Mở khóa tài khoản"
                          >
                            Mở
                          </button>
                        )}
                        <button
                          className="inline-flex px-2.5 py-1 text-xs font-bold bg-red-50 hover:bg-red-600 text-red-650 hover:text-white rounded-lg transition cursor-pointer"
                          onClick={() => handleDeleteUser(user.user_id)}
                          title="Xóa tài khoản"
                        >
                          Xóa
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center text-slate-400 p-8 italic">
                      Chưa có học viên nào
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

export default AdminStudents;
