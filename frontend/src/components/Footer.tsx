import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="py-8 border-t border-slate-200 text-xs mt-12">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
        <div>
          <h5 className="font-bold text-slate-800 mb-3 text-sm">Liên Hệ</h5>
          <p className="text-slate-500 mb-1.5">
            Email: <a href="mailto:onlinecourse@learningplatform.com" className="text-accent hover:text-accent-hover font-semibold">onlinecourse@learningplatform.com</a>
          </p>
          <p className="text-slate-500">
            Hotline: <a href="tel:0794755447" className="text-accent hover:text-accent-hover font-semibold">0794 755 447</a>
          </p>
        </div>
        <div>
          <h5 className="font-bold text-slate-800 mb-3 text-sm">Địa Chỉ</h5>
          <p className="text-slate-500">Trà Vinh, Việt Nam</p>
        </div>
      </div>
      <hr className="border-slate-200 mb-4" />
      <div className="text-center text-slate-500">
        <p className="mb-0">&copy; 2026 Nền Tảng Học Tập Trực Tuyến. online course.</p>
      </div>
    </footer>
  );
};

export default Footer;
