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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await register(fullName, email, password);
      navigate('/login');
    } catch (err: any) {
      setError('Đăng ký thất bại. Email này có thể đã tồn tại.');
    }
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
                Tạo tài khoản học viên để tham gia các khóa học chất lượng cao, chia sẻ đánh giá và nhận lộ trình học tập cá nhân hóa do hệ thống AI đề xuất.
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
                  placeholder="Nguyễn Văn A"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-700">Địa chỉ Email</label>
                <input
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-none text-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent bg-white transition duration-200"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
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
      <Footer />
    </div>
  );
};

export default RegisterPage;

