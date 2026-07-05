import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Footer from '../components/Footer';

const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (fullName.trim().length < 5) {
      setError('Họ và tên không được ít hơn 5 ký tự.');
      return;
    }

    if (password.length < 6) {
      setError('Mật khẩu phải chứa ít nhất 6 ký tự.');
      return;
    }

    try {
      await register(fullName, email, password);
      setShowSuccessModal(true);
    } catch (err: any) {
      if (err.response?.status === 409) {
        setError('Địa chỉ email này đã được đăng ký. Vui lòng sử dụng email khác.');
      } else {
        setError('Đăng ký thất bại. Email này có thể đã tồn tại.');
      }
    }
  };

  const handleCloseSuccess = () => {
    setShowSuccessModal(false);
    navigate('/login', { state: { firstLogin: true } });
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
                OL - NỀN TẢNG HỌC TẬP TRỰC TUYẾN
              </span>
              <h1 className="text-3xl font-extrabold tracking-tight leading-tight !text-white">
                Khởi Đầu Hành Trình <br />
                Chinh Phục Tri Thức.
              </h1>
              <p className="text-slate-400 text-xs leading-relaxed">
                Tạo tài khoản học viên để tham gia các khóa học chất lượng cao, chia sẻ đánh giá và nhận lộ trình học tập cá nhân hóa.
              </p>

              <div className="space-y-3.5 pt-6 border-t border-slate-800">
                <div className="flex items-center space-x-3 text-xs text-slate-300">
                  <span className="text-indigo-400 font-bold">✓</span>
                  <span>Đăng ký tài khoản nhanh chóng, bảo mật</span>
                </div>
                <div className="flex items-center space-x-3 text-xs text-slate-300">
                  <span className="text-indigo-400 font-bold">✓</span>
                  <span>Tiếp cận kho học liệu phong phú các ngành</span>
                </div>
                <div className="flex items-center space-x-3 text-xs text-slate-300">
                  <span className="text-indigo-400 font-bold">✓</span>
                  <span>Được đề xuất bài học phù hợp với trình độ</span>
                </div>
              </div>
            </div>

            <div className="text-[10px] text-slate-500 mt-6 relative z-10">
              © {new Date().getFullYear()} OL Course.
            </div>
          </div>

          {/* Right panel: Register form */}
          <div className="w-full md:w-1/2 p-10 flex flex-col justify-center space-y-6 bg-white">
            <div className="space-y-1.5">
              <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Đăng ký</h2>
              <p className="text-slate-400 text-xs">Tạo tài khoản mới để bắt đầu học tập ngay</p>
            </div>

            {error && (
              <div className="p-3.5 rounded-none bg-red-50 border-l-4 border-red-600 text-red-800 text-xs leading-relaxed font-semibold">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-700">Họ và tên</label>
                <input
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-none text-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent bg-white transition duration-200"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Họ và tên (tối thiểu 5 ký tự)"
                  minLength={5}
                  required
                />
              </div>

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
                  placeholder="Mật khẩu (tối thiểu 6 ký tự)"
                  minLength={6}
                  required
                />
              </div>

              <button
                className="w-full py-3 px-4 bg-black hover:bg-neutral-900 text-white text-xs font-bold uppercase tracking-widest rounded-none transition duration-200 cursor-pointer shadow-md border border-black"
                type="submit"
              >
                Đăng ký tài khoản
              </button>
            </form>

            <div className="text-center text-xs text-slate-500 pt-4 border-t border-slate-100">
              Đã có tài khoản?{' '}
              <Link to="/login" className="text-accent hover:text-accent-hover font-semibold transition underline decoration-1">
                Đăng nhập tại đây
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
            <div className="mx-auto flex items-center justify-center h-12 w-12 bg-emerald-50 border border-emerald-200 text-emerald-600 mb-4">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight mb-2">Đăng ký thành công</h3>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              Chúc mừng bạn đã tạo tài khoản học viên thành công! Vui lòng đăng nhập để bắt đầu tham gia các khóa học.
            </p>
            <button
              onClick={handleCloseSuccess}
              className="w-full py-2.5 bg-black hover:bg-neutral-900 text-white text-xs font-bold uppercase tracking-widest transition duration-200 cursor-pointer shadow-md border border-black"
            >
              Đăng nhập ngay
            </button>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default RegisterPage;

