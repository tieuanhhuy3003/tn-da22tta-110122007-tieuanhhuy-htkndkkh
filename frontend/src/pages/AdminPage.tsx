import React, { useEffect, useState } from 'react';
import api from '../services/api';

const AdminPage: React.FC = () => {
  const [dashboard, setDashboard] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [enrollments, setEnrollments] = useState<any[]>([]);

  useEffect(() => {
    const load = async () => {
      const d = await api.get('/admin/dashboard');
      const u = await api.get('/admin/users');
      const e = await api.get('/admin/enrollments');
      setDashboard(d.data);
      setUsers(u.data);
      setEnrollments(e.data);
    };
    load();
  }, []);

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-bold text-slate-800">Bảng quản trị</h3>
      {dashboard && (
        <div className="flex gap-4 mb-3">
          <div className="flex-1 p-3 bg-white border border-slate-200 rounded-xl text-slate-700 font-medium">Người dùng: {dashboard.users}</div>
          <div className="flex-1 p-3 bg-white border border-slate-200 rounded-xl text-slate-700 font-medium">Khóa học: {dashboard.courses}</div>
          <div className="flex-1 p-3 bg-white border border-slate-200 rounded-xl text-slate-700 font-medium">Lượt đăng ký: {dashboard.enrollments}</div>
        </div>
      )}

      <div>
        <h5 className="text-base font-bold text-slate-800 mb-3">Người dùng</h5>
        {users.map((u) => (
          <div key={u.user_id} className="border border-slate-200 rounded-xl p-3 mb-2 bg-white text-sm text-slate-700">
            {u.full_name} • {u.email} • {u.status}
          </div>
        ))}
      </div>

      <div>
        <h5 className="text-base font-bold text-slate-800 mt-6 mb-3">Lượt đăng ký</h5>
        {enrollments.map((e) => (
          <div key={e.enrollment_id} className="border border-slate-200 rounded-xl p-3 mb-2 bg-white text-sm text-slate-700">
            {e.full_name} - {e.title} ({e.status})
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminPage;
