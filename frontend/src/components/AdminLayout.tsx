import React from 'react';
import { Link } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';

interface AdminLayoutProps {
  children: React.ReactNode;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />
      <main className="flex-grow flex flex-col min-w-0">
        {/* Admin Top Header */}
        <div className="bg-white border-b border-slate-200 h-16 px-6 flex items-center justify-between shadow-sm">
          <div>
            <span className="text-lg font-bold text-slate-800">Trang quản trị</span>
          </div>
          <div>
            <Link to="/" className="inline-flex items-center text-xs font-semibold text-slate-600 hover:text-accent transition duration-150 border border-slate-200 hover:border-accent rounded-lg px-3 py-1.5 bg-white">
              ← Về trang chủ
            </Link>
          </div>
        </div>

        <div className="flex-grow p-6 md:p-8 max-w-7xl w-full mx-auto space-y-6">
          {children}
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
