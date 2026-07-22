import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminSidebar: React.FC = () => {
  const location = useLocation();
  const { logout, user } = useAuth();

  const getLinkClasses = (path: string) => {
    const baseClasses = "flex items-center px-4 py-3 rounded-xl text-sm font-semibold transition duration-150";
    if (location.pathname === path) {
      return `${baseClasses} bg-accent text-white shadow-md shadow-accent/20`;
    }
    return `${baseClasses} text-slate-400 hover:text-white hover:bg-slate-800/50`;
  };

  const menuItems = [
    { path: '/admin', label: 'Tổng quan hệ thống' },
    { path: '/admin/majors', label: 'Quản lý ngành học' },
    { path: '/admin/courses', label: 'Quản lý khóa học' },
    { path: '/admin/students', label: 'Quản lý học viên' },
    { path: '/admin/enrollments', label: 'Quản lý đăng ký' },
    { path: '/admin/ratings', label: 'Quản lý đánh giá' },
    { path: '/admin/instructors', label: 'Thông tin giảng viên' },
    ...(user?.role === 'admin' ? [{ path: '/admin/recommendations', label: 'Quản lý khuyến nghị' }] : []),
  ];

  return (
    <aside className="w-64 bg-slate-950 text-slate-100 flex flex-col justify-between p-6 border-r border-slate-900 shrink-0 min-h-screen">
      <div className="space-y-8">
        <div className="pb-4 border-b border-slate-900">
          <h3 className="text-base font-extrabold text-white tracking-wider uppercase">Bảng quản trị</h3>
        </div>

        <nav className="space-y-1">
          <ul className="space-y-1.5 list-none p-0 m-0">
            {menuItems.map((item) => (
              <li key={item.path}>
                <Link to={item.path} className={getLinkClasses(item.path)}>
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="pt-6 border-t border-slate-900">
        <button
          onClick={logout}
          className="w-full py-2.5 px-4 bg-transparent hover:bg-red-500/10 text-red-400 hover:text-red-300 border border-red-500/30 hover:border-red-500 rounded-xl text-xs font-bold transition duration-150 cursor-pointer"
        >
          Đăng xuất
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
