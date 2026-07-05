import React from 'react';
import Footer from '../components/Footer';

const AboutPage: React.FC = () => {
  return (
    <div className="space-y-24 py-8">
      {/* Giới thiệu hệ thống */}
      <section className="max-w-4xl mx-auto text-center space-y-6 px-4">
        <span className="inline-block px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-semibold uppercase tracking-wider rounded-full">
          Giới thiệu hệ thống
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
          Học trực tuyến thông minh cùng OL Course
        </h1>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-3xl mx-auto">
          Chúng tôi xây dựng nền tảng này nhằm giúp bạn tiếp cận kiến thức một cách thực tế và khoa học nhất. 
          Không chỉ là nơi học tập thông thường, hệ thống tự động phân tích nhu cầu của từng học viên 
          để gợi ý lộ trình học tập phù hợp, giúp bạn tiết kiệm thời gian và học đúng trọng tâm.
        </p>
      </section>

      {/* Hệ thống hoạt động như thế nào? */}
      <section className="max-w-5xl mx-auto space-y-12 px-4">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Hệ thống hoạt động như thế nào?
          </h2>
          <p className="text-slate-500 text-sm max-w-xl mx-auto">
            Quy trình đơn giản giúp bạn bắt đầu học tập và nhận gợi ý cá nhân hóa ngay lập tức.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-3">
            <span className="text-3xl font-extrabold text-indigo-600">01</span>
            <h3 className="text-base font-bold text-slate-900">Đăng ký tài khoản</h3>
            <p className="text-slate-600 text-xs leading-relaxed">
              Tạo tài khoản học viên nhanh chóng để bắt đầu thiết lập hồ sơ học tập cá nhân.
            </p>
          </div>

          <div className="space-y-3">
            <span className="text-3xl font-extrabold text-indigo-600">02</span>
            <h3 className="text-base font-bold text-slate-900">Tìm kiếm khóa học</h3>
            <p className="text-slate-600 text-xs leading-relaxed">
              Duyệt qua danh mục khóa học đa dạng hoặc để hệ thống tự động đề xuất dựa trên sở thích.
            </p>
          </div>

          <div className="space-y-3">
            <span className="text-3xl font-extrabold text-indigo-600">03</span>
            <h3 className="text-base font-bold text-slate-900">Học tập chủ động</h3>
            <p className="text-slate-600 text-xs leading-relaxed">
              Tự kiểm soát tiến độ, xem bài giảng, thực hành và gửi yêu cầu hỗ trợ khi gặp khó khăn.
            </p>
          </div>

          <div className="space-y-3">
            <span className="text-3xl font-extrabold text-indigo-600">04</span>
            <h3 className="text-base font-bold text-slate-900">Đánh giá & Cải tiến</h3>
            <p className="text-slate-600 text-xs leading-relaxed">
              Đánh giá khóa học để thuật toán hiểu rõ hành vi học tập và cải thiện gợi ý tiếp theo.
            </p>
          </div>
        </div>
      </section>

      {/* Các chức năng chính */}
      <section className="max-w-5xl mx-auto space-y-12 px-4">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Các chức năng chính
          </h2>
          <p className="text-slate-500 text-sm max-w-xl mx-auto">
            Hệ thống cung cấp đầy đủ các tính năng phục vụ cho cả học viên và quản trị viên.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-12">
          <div className="border-l-2 border-indigo-500 pl-4 space-y-2">
            <h3 className="text-base font-bold text-slate-900">Quản lý khóa học</h3>
            <p className="text-slate-600 text-xs leading-relaxed">
              Admin dễ dàng thêm mới, cập nhật thông tin, hình ảnh, học phí và thời lượng của từng chương trình học trực quan.
            </p>
          </div>

          <div className="border-l-2 border-indigo-500 pl-4 space-y-2">
            <h3 className="text-base font-bold text-slate-900">Đăng ký học trực tuyến</h3>
            <p className="text-slate-600 text-xs leading-relaxed">
              Học viên đăng ký khóa học và chờ xác nhận từ Admin. Riêng các khóa học miễn phí sẽ được kích hoạt tham gia học ngay lập tức.
            </p>
          </div>

          <div className="border-l-2 border-indigo-500 pl-4 space-y-2">
            <h3 className="text-base font-bold text-slate-900">Gợi ý cá nhân hóa (SVD)</h3>
            <p className="text-slate-600 text-xs leading-relaxed">
              Thuật toán phân rã ma trận tự động tính toán điểm phù hợp của các khóa học dựa trên lịch sử đánh giá của học viên.
            </p>
          </div>

          <div className="border-l-2 border-indigo-500 pl-4 space-y-2">
            <h3 className="text-base font-bold text-slate-900">Gợi ý khóa học tương tự</h3>
            <p className="text-slate-600 text-xs leading-relaxed">
              Hiển thị các khóa học liên quan cùng ngành học và độ khó ngay tại trang chi tiết để học viên dễ dàng tham khảo và lựa chọn.
            </p>
          </div>

          <div className="border-l-2 border-indigo-500 pl-4 space-y-2">
            <h3 className="text-base font-bold text-slate-900">Lọc và tìm kiếm nâng cao</h3>
            <p className="text-slate-600 text-xs leading-relaxed">
              Tìm kiếm khóa học theo từ khóa, lọc nhanh theo ngành học, mức độ khó, hoặc lọc riêng các khóa học hoàn toàn miễn phí.
            </p>
          </div>

          <div className="border-l-2 border-indigo-500 pl-4 space-y-2">
            <h3 className="text-base font-bold text-slate-900">Duyệt đăng ký trực quan</h3>
            <p className="text-slate-600 text-xs leading-relaxed">
              Hệ thống quản lý trạng thái đăng ký của học viên bằng nhãn màu sắc trực quan (Xanh lá: Đã đăng ký, Đỏ: Từ chối, Cam: Chờ duyệt).
            </p>
          </div>
        </div>
      </section>

      {/* Thuật toán sử dụng */}
      <section className="max-w-4xl mx-auto space-y-12 px-4">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Thuật toán sử dụng
          </h2>
          <p className="text-slate-500 text-sm max-w-xl mx-auto">
            Hệ thống tích hợp công nghệ học máy hiện đại để tính toán và tối ưu hóa kết quả gợi ý khóa học.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-3">
            <span className="inline-block px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-lg">
              CF (Collaborative Filtering)
            </span>
            <h3 className="text-lg font-bold text-slate-900">Lọc cộng tác</h3>
            <p className="text-slate-650 text-xs leading-relaxed">
              Phương pháp gợi ý dựa trên hành vi tương tác của cộng đồng. Hệ thống tìm kiếm các mối tương quan ẩn giữa 
              những học viên có chung sở thích học tập để đưa ra đề xuất khóa học phù hợp nhất.
            </p>
          </div>

          <div className="space-y-3">
            <span className="inline-block px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-lg">
              SVD (Singular Value Decomposition)
            </span>
            <h3 className="text-lg font-bold text-slate-900">Phân rã ma trận</h3>
            <p className="text-slate-650 text-xs leading-relaxed">
              Kỹ thuật toán học phân tách ma trận User-Item thưa thớt thành các ma trận nhân tố ẩn có số chiều thấp. 
              Mô hình được huấn luyện bằng thuật toán SGD giúp dự đoán điểm xếp hạng với sai số RMSE cực kỳ tối ưu.
              Trong hệ thống hiện tại, mô hình đang hoạt động với độ hội tụ RMSE đạt mức xuất sắc là 0.1659.
            </p>
          </div>
        </div>
      </section>

      {/* Công nghệ sử dụng */}
      <section className="max-w-4xl mx-auto space-y-12 px-4 mb-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Công nghệ sử dụng
          </h2>
          <p className="text-slate-500 text-sm max-w-xl mx-auto">
            Hệ thống được phát triển trên các nền tảng công nghệ mạnh mẽ, đồng bộ và bảo mật.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-x-12 gap-y-8">
          <div className="flex items-center space-x-3">
            <svg viewBox="-11.5 -10.23174 23 20.46348" className="w-7 h-7 text-[#00D8FF] fill-none stroke-current stroke-[1.2]">
              <circle cx="0" cy="0" r="2.05" fill="#00D8FF"/>
              <g stroke="#00D8FF" strokeWidth="1" fill="none">
                <ellipse rx="11" ry="4.2"/>
                <ellipse rx="11" ry="4.2" transform="rotate(60)"/>
                <ellipse rx="11" ry="4.2" transform="rotate(120)"/>
              </g>
            </svg>
            <span className="text-sm font-semibold text-slate-700">React</span>
          </div>

          <div className="flex items-center space-x-3">
            <svg viewBox="0 0 24 24" className="w-7 h-7 fill-[#339933]">
              <path d="M12 0l-10.4 6v12l10.4 6 10.4-6v-12L12 0zm7.2 16.5l-6.8 3.9v-7.8l6.8-3.9v7.8zm-8 4.6l-6.8-3.9v-7.8l6.8 3.9v7.8zm.8-13.8l6.8-3.9 6.8 3.9-6.8 3.9-6.8-3.9z"/>
            </svg>
            <span className="text-sm font-semibold text-slate-700">Node.js</span>
          </div>

          <div className="flex items-center space-x-3">
            <svg viewBox="0 0 24 24" className="w-7 h-7 fill-slate-800">
              <path d="M24 11.59H0v.82h24v-.82zm0-5.65H0v.82h24v-.82zm0 11.3H0v.82h24v-.82z"/>
            </svg>
            <span className="text-sm font-semibold text-slate-700">Express</span>
          </div>

          <div className="flex items-center space-x-3">
            <svg viewBox="0 0 24 24" className="w-7 h-7">
              <path d="M11.97 0C5.3 0 5.4 2.87 5.4 2.87v2.2h6.73v.96H5.4v5.33s-.08 2.88 2.8 2.88h1.66v-1.63c0-1.83 1.5-3.4 3.3-3.4h5.2s2.83-.08 2.83-2.8V5.63s.1-2.8-2.8-2.8V4.5c0-1.84-1.5-3.4-3.3-3.4H12z" fill="#3776AB"/>
              <path d="M12.03 24c6.67 0 6.6-2.87 6.6-2.87v-2.2H11.9v-.96h6.73V12.6s.08-2.88-2.8-2.88h-1.66v1.63c0 1.83-1.5 3.4-3.32 3.4h-5.2s-2.83.08-2.83 2.8v3.62s-.1 2.8 2.8 2.8V19.5c0 1.84 1.5 3.4 3.3 3.4h3.1z" fill="#FFD343"/>
              <circle cx="9" cy="3.5" r="0.75" fill="#fff"/>
              <circle cx="15" cy="20.5" r="0.75" fill="#fff"/>
            </svg>
            <span className="text-sm font-semibold text-slate-700">Python</span>
          </div>

          <div className="flex items-center space-x-3">
            <svg viewBox="0 0 24 24" className="w-7 h-7 fill-[#00758F]">
              <path d="M12.117 12.002c-.361 0-.655-.294-.655-.655s.294-.655.655-.655c.361 0 .655.294.655.655s-.294.655-.655.655zm.07 10c-5.514 0-10-4.486-10-10s4.486-10 10-10 10 4.486 10 10-4.486 10-10 10zM12 3a9 9 0 109 9 9 9 0 00-9-9z"/>
            </svg>
            <span className="text-sm font-semibold text-slate-700">MySQL</span>
          </div>

          <div className="flex items-center space-x-3">
            <svg viewBox="0 0 24 24" className="w-7 h-7 fill-[#38BDF8]">
              <path d="M12.001 4.8c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8 0.913 0.228 1.565 0.89 2.288 1.624C13.666 10.618 15.027 12 18.001 12c3.2 0 5.2-1.6 6 4.8-1.2 1.6-2.6 2.2-4.2 1.8-0.913-0.228-1.565-0.89-2.288-1.624C16.337 6.182 14.976 4.8 12.001 4.8zm-6 7.2c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8 0.913 0.228 1.565 0.89 2.288 1.624 1.177 1.194 2.538 2.576 5.512 2.576 3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-0.913-0.228-1.565-0.89-2.288-1.624C10.337 13.382 8.976 12 6.001 12z"/>
            </svg>
            <span className="text-sm font-semibold text-slate-700">Tailwind CSS</span>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default AboutPage;
