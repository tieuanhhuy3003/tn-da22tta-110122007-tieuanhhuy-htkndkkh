import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Footer from '../components/Footer';

const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const isFirstLogin = location.state?.firstLogin || false;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      setShowSuccessModal(true);
    } catch (err: any) {
      setError('Đăng nhập thất bại. Vui lòng kiểm tra lại email và mật khẩu.');
    }
  };

  const handleCloseSuccess = () => {
    setShowSuccessModal(false);
    navigate('/');
  };

  return (
    <div className="flex flex-col min-h-[75vh] justify-between">
      <div className="flex items-center justify-center py-6 md:py-12">
        <div className="w-full max-w-4xl bg-white border border-slate-200 rounded-none shadow-2xl flex flex-col md:flex-row overflow-hidden">
          {/* Left panel: Gradient Branding */}
          <div className="w-full md:w-1/2 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-10 text-white flex flex-col justify-between relative overflow-hidden">
            {/* Background vector glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500 opacity-10 rounded-full blur-3xl pointer-events-none transform translate-x-20 -translate-y-20"></div>

            <div className="relative z-10 space-y-6 my-auto">
              <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-300 bg-indigo-500/10 px-3 py-1.5 rounded-none border border-indigo-500/20 inline-block">
                OL COURSE - NỀN TẢNG HỌC TẬP TRỰC TUYẾN
              </span>
              <h1 className="text-3xl font-extrabold tracking-tight leading-tight !text-white">
                Khám Phá Tri Thức <br />
                Theo Lộ Trình Riêng.
              </h1>
              <p className="text-slate-400 text-xs">Đăng nhập để quản lý khóa học, theo dõi quá trình học tập và nhận các đề xuất khóa học thông minh.</p>
              <div className="space-y-3.5 pt-6 border-t border-slate-800">
                <div className="flex items-center space-x-3 text-xs text-slate-300">
                  <span className="text-indigo-400 font-bold">✓</span>
                  <span>Gợi ý khóa học thông minh dựa trên AI</span>
                </div>
                <div className="flex items-center space-x-3 text-xs text-slate-300">
                  <span className="text-indigo-400 font-bold">✓</span>
                  <span>Đăng ký học trực quan, theo dõi dễ dàng</span>
                </div>
                <div className="flex items-center space-x-3 text-xs text-slate-300">
                  <span className="text-indigo-400 font-bold">✓</span>
                  <span>Hệ thống phản hồi, đánh giá tin cậy</span>
                </div>
              </div>
            </div>

            <div className="text-[10px] text-slate-500 mt-6 relative z-10">
              © {new Date().getFullYear()} OL Course.
            </div>
          </div>

          {/* Right panel: Login form */}
          <div className="w-full md:w-1/2 p-10 flex flex-col justify-center space-y-6 bg-white">
            <div className="space-y-1.5">
              <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Đăng nhập</h2>
              <p className="text-slate-400 text-xs">
                Chào mừng bạn đến với hệ thống học trực tuyến
              </p>
            </div>

            {error && (
              <div className="p-3.5 rounded-none bg-red-50 border-l-4 border-red-600 text-red-800 text-xs leading-relaxed font-semibold">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-700">Địa chỉ Email</label>
                <input
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-none text-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent bg-white transition duration-200"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@gmail.com"
                  type="email"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-700">Mật khẩu</label>
                <input
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-none text-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent bg-white transition duration-200"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>

              <button
                className="w-full py-3 px-4 bg-black hover:bg-neutral-900 text-white text-xs font-bold uppercase tracking-widest rounded-none transition duration-200 cursor-pointer shadow-md border border-black"
                type="submit"
              >
                Đăng nhập hệ thống
              </button>
            </form>

            <div className="text-center text-xs text-slate-500 pt-4 border-t border-slate-100">
              Bạn chưa có tài khoản?{' '}
              <Link to="/register" className="text-accent hover:text-accent-hover font-semibold transition underline decoration-1">
                Đăng ký tại đây
              </Link>
            </div>
        </div>
      </div>
      </div>

      {showSuccessModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-white border border-slate-200 shadow-2xl p-8 max-w-sm w-full mx-4 text-center relative">
            <button
              onClick={handleCloseSuccess}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 font-extrabold text-lg cursor-pointer focus:outline-none"
              aria-label="Đóng"
            >
              ✕
            </button>
            <div className="mx-auto flex items-center justify-center h-12 w-12 bg-indigo-50 border border-indigo-200 text-indigo-600 mb-4">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight mb-2">Đăng nhập thành công</h3>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              {isFirstLogin
                ? 'Chào mừng bạn đến với hệ thống. Khám phá các khóa học và bắt đầu lộ trình học tập của bạn!'
                : 'Chào mừng bạn quay lại hệ thống. Khám phá các khóa học và bắt đầu lộ trình học tập của bạn!'}
            </p>
            <button
              onClick={handleCloseSuccess}
              className="w-full py-2.5 bg-black hover:bg-neutral-900 text-white text-xs font-bold uppercase tracking-widest transition duration-200 cursor-pointer shadow-md border border-black"
            >
              Vào trang chủ
            </button>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default LoginPage;

