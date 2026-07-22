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
              Trong hệ thống hiện tại, mô hình đang hoạt động với độ hội tụ RMSE đạt mức cao không quá 0.7 điểm.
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
            <img src="/logo/reactjs.png" alt="React" className="w-7 h-7 object-contain" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            <span className="text-sm font-semibold text-slate-700">React</span>
          </div>

          <div className="flex items-center space-x-3">
            <img src="/logo/nodejs.png" alt="Node.js" className="w-7 h-7 object-contain" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            <span className="text-sm font-semibold text-slate-700">Node.js</span>
          </div>

          <div className="flex items-center space-x-3">
            <img src="/logo/expressjs.png" alt="Express" className="w-7 h-7 object-contain" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            <span className="text-sm font-semibold text-slate-700">Express</span>
          </div>

          <div className="flex items-center space-x-3">
            <img src="/logo/python.png" alt="Python" className="w-7 h-7 object-contain" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            <span className="text-sm font-semibold text-slate-700">Python</span>
          </div>

          <div className="flex items-center space-x-3">
            <img src="/logo/mysql.png" alt="MySQL" className="w-7 h-7 object-contain" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            <span className="text-sm font-semibold text-slate-700">MySQL</span>
          </div>

          <div className="flex items-center space-x-3">
            <img src="/logo/tailwindcss.png" alt="Tailwind CSS" className="w-7 h-7 object-contain" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            <span className="text-sm font-semibold text-slate-700">Tailwind CSS</span>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default AboutPage;
