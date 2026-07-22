import React, { useEffect, useState, useRef } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Footer from '../components/Footer';

const ProfilePage: React.FC = () => {
  const { user, updateUser, logout } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showReauthModal, setShowReauthModal] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setIsLoading(true);
        const response = await api.get('/auth/profile');
        const userData = response.data.user;
        setFullName(userData.full_name || '');
        setEmail(userData.email || '');
        setPhoneNumber(userData.phone_number || '');
        setAvatarUrl(userData.avatar_url || '');
      } catch (err: any) {
        setError('Không thể tải thông tin hồ sơ.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleAvatarClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    if (!file.type.startsWith('image/')) {
      setError('Vui lòng chọn tệp hình ảnh.');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const base64Data = reader.result as string;
      try {
        setIsUploading(true);
        setError('');
        const response = await api.post('/auth/upload-avatar', {
          base64Data,
          fileName: file.name,
        });
        setAvatarUrl(response.data.fileUrl);
        setSuccess('Ảnh đại diện đã được tải lên tạm thời. Nhấn "Lưu thay đổi" để áp dụng.');
      } catch (err: any) {
        setError(err.response?.data?.message || 'Lỗi khi tải lên hình ảnh.');
      } finally {
        setIsUploading(false);
      }
    };
    reader.onerror = () => {
      setError('Lỗi khi đọc tệp tin.');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password && password.length < 6) {
      setError('Mật khẩu mới phải có tối thiểu 6 ký tự.');
      return;
    }

    if (password && (!currentPassword || currentPassword.trim() === '')) {
      setError('Vui lòng nhập mật khẩu hiện tại để đổi mật khẩu.');
      return;
    }

    if (password && password === currentPassword) {
      setError('Mật khẩu mới phải khác mật khẩu hiện tại.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    const hasPasswordChange = password && password.trim() !== '';

    try {
      setIsLoading(true);
      const response = await api.put('/auth/profile', {
        full_name: fullName,
        email,
        phone_number: phoneNumber,
        avatar_url: avatarUrl,
        password,
        currentPassword,
      });

      const updatedUser = response.data.user;

      if (hasPasswordChange) {
        setShowReauthModal(true);
      } else {
        updateUser(updatedUser);
        setSuccess('Cập nhật hồ sơ thành công!');
      }
      setPassword('');
      setConfirmPassword('');
      setCurrentPassword('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Cập nhật hồ sơ thất bại.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseReauth = () => {
    setShowReauthModal(false);
    logout();
  };

  // Lấy chữ cái đầu làm avatar mặc định
  const getInitials = (name: string) => {
    if (!name) return 'U';
    const parts = name.trim().split(' ');
    const lastPart = parts[parts.length - 1];
    return lastPart ? lastPart.charAt(0).toUpperCase() : 'U';
  };

  return (
    <div className="flex flex-col min-h-[75vh] justify-between">
      <div className="py-6 md:py-12">
        <h2 className="text-2xl font-extrabold text-slate-800 mb-6 uppercase tracking-tight">Hồ sơ cá nhân</h2>

        <div className="w-full bg-white border border-slate-200 rounded-none shadow-xl flex flex-col md:flex-row overflow-hidden">
          {/* Cột trái: Ảnh đại diện & Hướng dẫn */}
          <div className="w-full md:w-1/3 bg-slate-50 p-8 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-slate-200">
            <div className="relative group cursor-pointer" onClick={handleAvatarClick}>
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={fullName}
                  className="w-36 h-36 object-cover border-2 border-slate-200 group-hover:opacity-75 transition duration-200"
                />
              ) : (
                <div className="w-36 h-36 bg-slate-900 text-white flex items-center justify-center text-5xl font-black border-2 border-slate-200 group-hover:opacity-75 transition duration-200">
                  {getInitials(fullName || user?.full_name || '')}
                </div>
              )}

              {/* Overlay thay đổi ảnh khi hover */}
              <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-200">
                <span className="text-white text-xs font-bold uppercase tracking-wider">Đổi ảnh</span>
              </div>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />

            <p className="mt-4 text-xs text-slate-500 text-center leading-relaxed">
              Nhấp vào ảnh để thay đổi ảnh đại diện. <br />
              Hỗ trợ tệp PNG, JPG hoặc GIF.
            </p>

            {avatarUrl && (
              <button
                type="button"
                onClick={() => {
                  setAvatarUrl('');
                  setSuccess('Ảnh đại diện đã được gỡ. Nhấn "Lưu thay đổi" để áp dụng.');
                }}
                className="mt-3 text-xs text-red-500 hover:text-red-700 underline focus:outline-none cursor-pointer"
              >
                Gỡ ảnh đại diện
              </button>
            )}

            {isUploading && (
              <div className="mt-3 flex items-center space-x-2 text-xs text-indigo-600 font-semibold">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Đang tải lên...</span>
              </div>
            )}
          </div>

          {/* Cột phải: Form thông tin */}
          <div className="w-full md:w-2/3 p-8 md:p-10 bg-white">
            {error && (
              <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-600 text-red-800 text-xs font-semibold">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-6 p-4 bg-emerald-50 border-l-4 border-emerald-600 text-emerald-800 text-xs font-semibold">
                {success}
              </div>
            )}

            {isLoading && !fullName ? (
              <div className="py-12 flex items-center justify-center space-x-2 text-sm text-slate-500">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Đang tải thông tin hồ sơ...</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Họ tên */}
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-700">Họ và tên</label>
                    <input
                      type="text"
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-none text-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent bg-white transition duration-200"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Nguyễn Văn A"
                      required
                    />
                  </div>

                  {/* Địa chỉ email */}
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-700">Địa chỉ Email</label>
                    <input
                      type="email"
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-none text-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent bg-white transition duration-200"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      required
                    />
                  </div>

                  {/* Số điện thoại */}
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-700">Số điện thoại</label>
                    <input
                      type="tel"
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-none text-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent bg-white transition duration-200"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}

                    />
                  </div>

                  {/* Vai trò (Chỉ xem) */}
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-700">Vai trò</label>
                    <input
                      type="text"
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-none text-sm bg-slate-100 text-slate-500 cursor-not-allowed"
                      value={user?.role === 'admin' ? 'Quản trị viên' : user?.role === 'staff' ? 'Nhân viên' : 'Học viên'}
                      disabled
                    />
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-6 space-y-4">
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Đổi mật khẩu</h3>
                  <p className="text-xs text-slate-400">Bỏ trống nếu bạn không muốn thay đổi mật khẩu hiện tại.</p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Mật khẩu hiện tại */}
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-700">Mật khẩu hiện tại</label>
                      <input
                        type="password"
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-none text-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent bg-white transition duration-200"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="Nhập mật khẩu hiện tại"
                      />
                    </div>

                    {/* Mật khẩu mới */}
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-700">Mật khẩu mới</label>
                      <input
                        type="password"
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-none text-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent bg-white transition duration-200"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Tối thiểu 6 ký tự"
                      />
                    </div>

                    {/* Xác nhận mật khẩu mới */}
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-700">Xác nhận mật khẩu</label>
                      <input
                        type="password"
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-none text-sm placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent bg-white transition duration-200"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Nhập lại mật khẩu mới"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    type="submit"
                    className="py-3 px-6 bg-black hover:bg-neutral-900 text-white text-xs font-bold uppercase tracking-widest rounded-none transition duration-200 cursor-pointer shadow-md border border-black flex items-center space-x-2"
                    disabled={isLoading}
                  >
                    {isLoading && (
                      <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                    )}
                    <span>Lưu thay đổi</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {showReauthModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-white border border-slate-200 shadow-2xl p-8 max-w-sm w-full mx-4 text-center relative">
            <button
              onClick={handleCloseReauth}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 font-extrabold text-lg cursor-pointer focus:outline-none"
              aria-label="Đóng"
            >
              ✕
            </button>
            <div className="mx-auto flex items-center justify-center h-12 w-12 bg-amber-50 border border-amber-200 text-amber-600 mb-4">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight mb-2">Đổi mật khẩu thành công</h3>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              Mật khẩu của bạn đã được cập nhật. Bạn cần đăng nhập lại bằng mật khẩu mới để tiếp tục phiên làm việc.
            </p>
            <button
              onClick={handleCloseReauth}
              className="w-full py-2.5 bg-black hover:bg-neutral-900 text-white text-xs font-bold uppercase tracking-widest transition duration-200 cursor-pointer shadow-md border border-black"
            >
              Đăng nhập lại
            </button>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default ProfilePage;
