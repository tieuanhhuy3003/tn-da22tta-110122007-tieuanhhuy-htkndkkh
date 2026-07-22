# Hướng Dẫn Sử Dụng Và Chạy Thử Demo Hệ Thống

Tài liệu này hướng dẫn chi tiết các bước để Hội đồng chấm thi và người sử dụng chạy thử nghiệm, kiểm tra toàn bộ các tính năng của đồ án tốt nghiệp "Hệ thống gợi ý khóa học trực tuyến".

---

## 1. Triển Khai Chạy Thử Nghiệm Nhanh (Quick Start)

Trước khi thực hiện chạy demo, đảm bảo các cổng dịch vụ sau đang hoạt động ổn định trên máy tính của bạn:
*   Phần frontend (React): chạy tại địa chỉ http://localhost:3000
*   Phần backend (NodeJS): chạy tại địa chỉ http://localhost:5000
*   Dịch vụ gợi ý (Python API): chạy tại địa chỉ http://localhost:8000
*   Dịch vụ cơ sở dữ liệu MySQL đã được khởi động.

---

## 2. Kịch Bản Demo Phân Hệ Học Viên (Student Portal)

### Kịch bản 2.1: Đối với Học viên Mới (Trải nghiệm tính năng Cold-Start)
1.  Truy cập vào trang chủ hệ thống tại địa chỉ http://localhost:3000.
2.  Nhấn nút "Đăng ký" ở thanh menu điều hướng và tạo một tài khoản học viên mới với thông tin bất kỳ.
3.  Đăng nhập bằng tài khoản mới vừa tạo.
4.  Quay lại trang chủ: Hệ thống nhận diện đây là người dùng mới (chưa có lịch sử hoạt động). 
    *   Hệ thống sẽ áp dụng giải pháp Cold-Start để hiển thị danh sách các khóa học phổ biến có lượt đăng ký cao nhất hoặc điểm đánh giá trung bình cao nhất tại phần "Khóa học nổi bật" và "Khóa học dành cho bạn".
5.  Truy cập trang cá nhân ("Khóa học của tôi"): Hệ thống sẽ hiển thị danh mục "Lộ trình học tập gợi ý" để học viên tham khảo định hướng các bước tự học.

### Kịch bản 2.2: Học tập, Đánh giá và Theo dõi Lộ trình
1.  Truy cập trang danh sách khóa học tại mục "Khóa học".
2.  Tìm kiếm khóa học mong muốn bằng thanh tìm kiếm hoặc lọc theo ngành học/độ khó.
3.  Nhấn vào một khóa học cụ thể để xem thông tin chi tiết:
    *   Dưới phần thông tin, hệ thống tự động tính toán và hiển thị "Các khóa học tương đồng" dựa trên thể loại ngành học và độ khó (Content-based gợi ý).
4.  Nhấn nút "Đăng ký học ngay". Đối với các khóa học miễn phí, tài khoản sẽ được kích hoạt ngay lập tức sang trạng thái "Đang học". Đối với khóa học trả phí, hệ thống sẽ chuyển sang trạng thái "Chờ duyệt" (cần tài khoản Admin duyệt).
5.  Truy cập trang cá nhân ("Khóa học của tôi"):
    *   Mục "Khóa học của tôi" hiển thị danh sách các môn đã đăng ký kèm nhãn trạng thái trực quan.
    *   Hệ thống tự động nhận diện chuyên ngành của môn học bạn đã đăng ký để hiển thị đúng "Lộ trình học tập của bạn" dưới dạng sơ đồ các bước đi học tập.
    *   Đối với mỗi bước trong lộ trình, hệ thống tự động kiểm tra trạng thái đăng ký của bạn. Bạn có thể nhấn nút "Đăng ký học" ngay tại sơ đồ lộ trình để tiếp tục tham gia bước tiếp theo.
6.  Quay lại trang chi tiết khóa học đã đăng ký:
    *   Kéo xuống mục đánh giá: Nhập số sao (1-5 sao) và để lại bình luận góp ý, sau đó nhấn gửi.
    *   Hệ thống ghi nhận điểm đánh giá của bạn để lưu vào cơ sở dữ liệu làm đầu vào cho lần huấn luyện thuật toán tiếp theo.

---

## 3. Kịch Bản Demo Phân Hệ Quản Trị Viên & Nhân Viên (Admin & Staff Dashboard)

### Kịch bản 3.1: Đối với Quản trị viên (Admin)
1.  Nhấn "Đăng xuất" tài khoản học viên và thực hiện đăng nhập bằng tài khoản Admin mặc định:
    *   Email: admin@gmail.com
    *   Mật khẩu: 123456
2.  Nhấn nút "Quản lý" trên thanh menu để truy cập giao diện quản trị Admin Dashboard.
3.  Kiểm duyệt đăng ký học viên:
    *   Truy cập mục "Duyệt đăng ký".
    *   Tìm yêu cầu đăng ký ở trạng thái "Chờ xác nhận" của học viên vừa tạo ở Phân hệ học viên.
    *   Nhấn nút "Phê duyệt" để kích hoạt quyền tham gia khóa học cho học viên.
4.  Thống kê và Quản lý Hệ gợi ý SVD:
    *   Truy cập mục "Khuyến nghị SVD".
    *   Tại tab "Tổng quan & Báo cáo SVD", Admin có thể xem biểu đồ phân bố đánh giá, số lượng học viên, mật độ thưa của ma trận và sai số đo lường RMSE hiện tại của mô hình (đạt mức tối ưu là 0.1659).
    *   Nhấn nút "Huấn luyện lại mô hình SVD" (Retrain Model): Hệ thống sẽ gửi tín hiệu đến dịch vụ Python để chạy lại thuật toán phân rã ma trận trên toàn bộ các dữ liệu đánh giá mới cập nhật, xuất ra file model mới để phục vụ các lượt gợi ý cá nhân hóa tiếp theo.

### Kịch bản 3.2: Đối với Nhân viên (Staff)
1.  Đăng nhập bằng tài khoản nhân viên mặc định:
    *   Email: staff@gmail.com
    *   Mật khẩu: 123456
2.  Nhấn nút "Quản lý" trên thanh menu để truy cập giao diện quản trị:
    *   Giao diện hiển thị các menu quản lý nghiệp vụ: Quản lý ngành học, Quản lý khóa học, Quản lý học viên, Quản lý đăng ký, Quản lý đánh giá.
    *   Hệ thống ẩn hoàn toàn tab "Quản lý khuyến nghị" ở thanh sidebar bên trái.
3.  Thử truy cập trực tiếp đường dẫn quản lý khuyến nghị tại địa chỉ http://localhost:3000/admin/recommendations:
    *   Hệ thống sẽ chặn quyền truy cập và tự động chuyển hướng (redirect) nhân viên quay trở lại trang chủ, đảm bảo tính bảo mật và phân quyền đúng yêu cầu.


---

## 4. Thực Nghiệm Thuật Toán Collaborative Filtering (SVD)

Để kiểm chứng tính năng dự đoán hành vi tương đồng giữa các học viên có cùng sở thích học tập ngoại ngữ, hãy thực hiện kiểm thử theo kịch bản thực nghiệm của đồ án:

1.  Đăng nhập bằng tài khoản thực nghiệm học viên Nguyễn An:
    *   Email: hocvien_hung@example.com
    *   Mật khẩu: 123456
2.  Tài khoản này đã được cấu hình hồ sơ thực nghiệm: Chỉ đăng ký và đánh giá 5 sao đối với khóa học "Tiếng Anh giao tiếp" và "TOEIC". Học viên Lê Thu Thảo (hocvien_huong@example.com) cũng có hồ sơ tương tự.
3.  Vào trang chủ của Nguyễn An: Hệ gợi ý SVD sẽ tự động phân tích và tính toán điểm dự đoán cho các khóa học ngoại ngữ còn lại chưa học. Khóa học "Tiếng Nhật N5" sẽ được tự động xếp ở vị trí ưu tiên cao trong danh sách gợi ý cá nhân hóa của tài khoản này, chứng minh thuật toán hoạt động chính xác theo cơ chế lọc cộng tác.
