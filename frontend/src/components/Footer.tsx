import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="py-5 mt-5 border-top">
      <div className="row">
        <div className="col-md-4 mb-4">
          <h6 className="fw-bold mb-3">Liên Hệ</h6>
          <p className="text-muted mb-2">
            Email: <a href="mailto:onlinecourse@learningplatform.com" className="footer-link">onlinecourse@learningplatform.com</a>
          </p>
          <p className="text-muted">
            Hotline: <a href="tel:19001234" className="footer-link">1900-1234</a>
          </p>
        </div>
        <div className="col-md-4 mb-4">
          <h6 className="fw-bold mb-3">Địa Chỉ</h6>
          <p className="text-muted">Trà Vinh, Việt Nam</p>
        </div>
      </div>
      <hr />
      <div className="text-center text-muted">
        <p className="mb-0">&copy; 2024 Nền Tảng Học Tập Trực Tuyến. online course.</p>
      </div>
    </footer>
  );
};

export default Footer;
