import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setIsOpen(false);
  };

  const getLinkClass = (path: string) => {
    const isActive = path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);
    return `text-sm font-semibold transition-all duration-300 ease-in-out pb-1 border-b-2 ${isActive ? 'text-white border-accent' : 'text-slate-300 hover:text-white border-transparent hover:border-accent/40'
      }`;
  };

  const getMobileLinkClass = (path: string) => {
    const isActive = path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);
    return `block px-3 py-2 rounded-none text-base font-medium transition-all duration-300 ease-in-out border-l-4 ${isActive ? 'text-white bg-slate-800 border-accent font-bold' : 'text-slate-300 hover:text-white hover:bg-slate-800/50 border-transparent hover:border-accent/30'
      }`;
  };

  return (
    <nav className="bg-primary text-white sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo / Brand */}
          <div className="flex-shrink-0">
            <Link
              to="/"
              className="text-xl font-extrabold tracking-tight text-white hover:opacity-90 transition-all duration-300 ease-in-out"
              onClick={() => setIsOpen(false)}
            >
              OL Course
            </Link>
          </div>

          {/* Desktop Navigation Links - Centered */}
          <div className="hidden md:flex items-center justify-center flex-grow space-x-6 px-4">
            <Link to="/" className={getLinkClass('/')}>
              Trang chủ
            </Link>
            <Link to="/about" className={getLinkClass('/about')}>
              Giới thiệu
            </Link>
            <Link to="/courses" className={getLinkClass('/courses')}>
              Khóa học
            </Link>
            {user && (
              <Link to="/my-learning" className={getLinkClass('/my-learning')}>
                Khóa học của tôi
              </Link>
            )}
          </div>

          {/* Desktop Navigation Right Side - Hotline & Account */}
          <div className="hidden md:flex items-center space-x-6 flex-shrink-0">
            <a
              href="tel:0794755447"
              className="flex items-center space-x-1.5 text-sm font-semibold text-slate-300 hover:text-white transition-colors duration-300 border-l border-slate-700 pl-6 h-6"
            >
              <svg className="w-4 h-4 text-accent" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-1C7.82 18 2 12.18 2 5V3z" />
              </svg>
              <span>Hotline: <span className="text-accent font-bold">0794 755 447</span></span>
            </a>

            {user ? (
              <div className="relative group py-2">
                <button className="flex items-center space-x-2 text-sm font-semibold text-slate-300 hover:text-white transition-all duration-300 focus:outline-none">
                  {user.avatar_url ? (
                    <img src={user.avatar_url} alt={user.full_name} className="w-7 h-7 object-cover border border-slate-700 rounded-none" />
                  ) : (
                    <span className="w-7 h-7 bg-slate-800 text-white flex items-center justify-center text-[10px] font-bold border border-slate-700 rounded-none">
                      {user.full_name.charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span>{user.full_name}</span>
                  <svg className="w-3.5 h-3.5 text-slate-400 group-hover:text-white transition-transform duration-200 group-hover:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"></path>
                  </svg>
                </button>

                {/* Dropdown Menu (on hover) */}
                <div className="absolute right-0 top-full w-48 bg-slate-900 border border-slate-800 shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 rounded-none">
                  <div className="py-1">
                    <Link
                      to="/profile"
                      className="block px-4 py-2.5 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors duration-200"
                    >
                      Xem hồ sơ
                    </Link>
                    {(user.role === 'admin' || user.role === 'staff') && (
                      <Link
                        to="/admin"
                        className="block px-4 py-2.5 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors duration-200"
                      >
                        🔧 Trang quản trị
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="w-full text-left block px-4 py-2.5 text-xs font-semibold text-rose-400 hover:text-rose-350 hover:bg-rose-950/20 border-t border-slate-800 transition-colors duration-200"
                    >
                      Đăng xuất tài khoản
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link 
                  to="/login" 
                  className="text-sm font-semibold text-slate-300 hover:text-white transition-colors duration-200"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="text-sm font-semibold bg-accent hover:bg-accent-hover text-white px-4 py-1.5 rounded-none transition-all duration-300 shadow-sm hover:shadow-accent-hover"
                >
                  Đăng ký
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger menu toggle */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-slate-300 hover:text-white focus:outline-none"
              aria-label="Toggle menu"
            >
              <svg className="h-6 w-6" stroke="currentColor" fill="none" viewBox="0 0 24 24">
                {isOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Collapsed Menu */}
      {isOpen && (
        <div className="md:hidden px-2 pt-2 pb-4 space-y-1 sm:px-3 bg-primary-light border-t border-slate-800">
          <Link
            to="/"
            onClick={() => setIsOpen(false)}
            className={getMobileLinkClass('/')}
          >
            Trang chủ
          </Link>
          <Link
            to="/about"
            onClick={() => setIsOpen(false)}
            className={getMobileLinkClass('/about')}
          >
            Giới thiệu
          </Link>
          <Link
            to="/courses"
            onClick={() => setIsOpen(false)}
            className={getMobileLinkClass('/courses')}
          >
            Khóa học
          </Link>
          {user ? (
            <>
              <Link
                to="/my-learning"
                onClick={() => setIsOpen(false)}
                className={getMobileLinkClass('/my-learning')}
              >
                Khóa học của tôi
              </Link>
              <Link
                to="/profile"
                onClick={() => setIsOpen(false)}
                className={`${getMobileLinkClass('/profile')} flex items-center space-x-2`}
              >
                {user.avatar_url ? (
                  <img src={user.avatar_url} alt={user.full_name} className="w-6 h-6 object-cover border border-slate-700" />
                ) : (
                  <span className="w-6 h-6 bg-slate-800 text-white flex items-center justify-center text-[10px] font-bold border border-slate-700">
                    {user.full_name.charAt(0).toUpperCase()}
                  </span>
                )}
                <span>Hồ sơ</span>
              </Link>
              {(user.role === 'admin' || user.role === 'staff') && (
                <Link
                  to="/admin"
                  onClick={() => setIsOpen(false)}
                  className={getMobileLinkClass('/admin')}
                >
                  Quản trị
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-400 hover:text-red-300 hover:bg-slate-800 transition"
              >
                Đăng xuất ({user.full_name})
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                onClick={() => setIsOpen(false)}
                className={getMobileLinkClass('/login')}
              >
                Đăng nhập
              </Link>
              <Link
                to="/register"
                onClick={() => setIsOpen(false)}
                className="block px-3 py-2 rounded-md text-base font-medium bg-accent hover:bg-accent-hover text-white text-center transition"
              >
                Đăng ký
              </Link>
            </>
          )}
          <div className="pt-4 pb-2 border-t border-slate-800 px-3 flex items-center justify-between">
            <span className="text-sm font-medium text-slate-400">Hỗ trợ 24/7</span>
            <a
              href="tel:0794755447"
              className="flex items-center space-x-1.5 text-sm font-bold text-accent hover:text-accent-hover transition-colors duration-300"
            >
              <svg className="w-4 h-4 text-accent" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-1C7.82 18 2 12.18 2 5V3z" />
              </svg>
              <span>0794 755 447</span>
            </a>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
