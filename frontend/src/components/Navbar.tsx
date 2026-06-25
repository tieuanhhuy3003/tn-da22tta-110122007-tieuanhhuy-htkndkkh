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
    return `text-sm font-semibold transition-all duration-300 ease-in-out pb-1 border-b-2 ${
      isActive ? 'text-white border-accent' : 'text-slate-300 hover:text-white border-transparent hover:border-accent/40'
    }`;
  };

  const getMobileLinkClass = (path: string) => {
    const isActive = path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);
    return `block px-3 py-2 rounded-none text-base font-medium transition-all duration-300 ease-in-out border-l-4 ${
      isActive ? 'text-white bg-slate-800 border-accent font-bold' : 'text-slate-300 hover:text-white hover:bg-slate-800/50 border-transparent hover:border-accent/30'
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

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/" className={getLinkClass('/')}>
              Trang chủ
            </Link>
            <Link to="/courses" className={getLinkClass('/courses')}>
              Khóa học
            </Link>
            {user ? (
              <>
                <Link to="/my-learning" className={getLinkClass('/my-learning')}>
                  Khóa học của tôi
                </Link>
                {user.role === 'admin' && (
                  <Link to="/admin" className={getLinkClass('/admin')}>
                    Quản trị
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="text-sm font-semibold border border-slate-700 hover:border-white hover:bg-white/5 px-3 py-1.5 rounded transition-all duration-300 ease-in-out"
                >
                  Đăng xuất ({user.full_name})
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className={getLinkClass('/login')}>
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="text-sm font-semibold bg-accent hover:bg-accent-hover text-white px-4 py-2 rounded transition-all duration-300 ease-in-out shadow-sm hover:shadow-accent-hover"
                >
                  Đăng ký
                </Link>
              </>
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
              {user.role === 'admin' && (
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
        </div>
      )}
    </nav>
  );
};

export default Navbar;
