# Đồ Án Tốt Nghiệp: Hệ Thống Gợi Ý Khóa Học Trực Tuyến (Online Learning Platform)

## THÔNG TIN ĐỀ TÀI & TÁC GIẢ
* **Đề tài**: Nghiên cứu và xây dựng hệ thống học tập trực tuyến tích hợp công cụ gợi ý khóa học thông minh sử dụng thuật toán Collaborative Filtering (SVD) và Content-based Filtering.
* **Sinh viên thực hiện**: Tiêu Anh Huy
* **Mã số sinh viên**: 110122007
* **Lớp**: DA22TTA
* **Chuyên ngành**: Công nghệ thông tin

---



---

## Các Tính Năng Chính

### 1. Phân Hệ Người Học (Client-side)
* **Xác thực & Tài khoản**: Đăng ký, đăng nhập bảo mật bằng mã hóa bcrypt và quản lý phiên bằng JWT.
* **Tìm kiếm & Lọc**: Tìm kiếm khóa học theo từ khóa, lọc theo ngành học/chuyên ngành.
* **Đăng ký học**: Đăng ký tham gia khóa học trực tuyến và theo dõi danh sách "Khóa học của tôi".
* **Yêu thích**: Đánh dấu các khóa học yêu thích để xem lại sau.
* **Đánh giá & Nhận xét**: Cho điểm số sao (1-5★) và để lại bình luận nhận xét về các khóa học đã trải nghiệm (có hỗ trợ sửa/xóa đánh giá của bản thân).

### 2. Phân Hệ Gợi Ý Khóa Học Thông Minh (AI Recommendation Engine)
* **Cá nhân hóa (Collaborative Filtering - SVD)**: Đề xuất khóa học dựa trên hành vi, lịch sử đăng ký và đánh giá của các học viên tương đồng bằng thuật toán phân rã ma trận SVD. Mô hình đã được tối ưu hóa đạt sai số hội tụ cực tốt **RMSE = 0.1659** (epochs = 150, learning rate = 0.02).
* **Cơ chế hoạt động linh hoạt (Fallback Mechanism)**: Hệ thống sử dụng thư viện `scikit-surprise` hiệu năng cao. Nếu môi trường triển khai thiếu trình biên dịch C++, hệ thống sẽ tự động chuyển sang giải thuật **SVD thuần bằng NumPy** do nhóm phát triển tự xây dựng, đảm bảo máy chủ chạy ổn định 100% không bị crash.
* **Giải quyết vấn đề khởi đầu lạnh (Cold-start)**: Tự động đề xuất các khóa học phổ biến, nổi bật nhất đối với người dùng mới chưa có dữ liệu hoạt động.
* **Gợi ý khóa học tương đồng (Content-based)**: Đề xuất các khóa học có nội dung và độ khó tương tự với khóa học học viên đang xem.
* **Giám sát mô hình**: Admin có thể theo dõi trực quan sai số của mô hình (RMSE), số lượng người dùng/khóa học được đưa vào huấn luyện thực tế.

### 3. Phân Hệ Quản Trị Viên (Admin Dashboard)
* **Thống kê tổng quan**: Số lượng học viên, khóa học, ngành học, lượt đăng ký và biểu đồ trực quan.
* **Quản lý chuyên ngành**: CRUD các chuyên ngành học.
* **Quản lý khóa học**: Thêm, sửa, xóa khóa học, tải lên hình ảnh đại diện (ảnh được lưu trữ trực tiếp trên ổ cứng của server backend).
* **Quản lý học viên**: Xem danh sách học viên, khóa/mở khóa tài khoản khi vi phạm chính sách.
* **Quản lý đăng ký học**: Phê duyệt và cập nhật tiến độ học của từng học viên.
* **Kiểm duyệt đánh giá**: Xem và xóa các bình luận/đánh giá không phù hợp.
* **Quản lý mô hình gợi ý**: Xem trạng thái hoạt động của Python Service, nhấn nút kích hoạt huấn luyện lại mô hình (Retrain Model) khi có dữ liệu mới.

---

## Kiến Trúc Hệ Thống

```
Frontend (React)    ──(Port 3000)──> Người dùng tương tác trên Trình duyệt
      │
      ▼ (HTTP / API Requests)
Backend (Node.js)    ──(Port 5000)──> Xử lý nghiệp vụ, quản lý Database (MySQL)
      │
      ▼ (Service-to-Service REST)
ML Service (Python)  ──(Port 8000)──> Xử lý thuật toán gợi ý (SVD, Content-Based)
```

---

## Công Nghệ Sử Dụng

* **Frontend**: React 18, TypeScript 4.9, Tailwind CSS, Axios.
* **Backend**: Node.js, Express, MySQL 8 (mysql2), JSON Web Token (JWT), bcryptjs.
* **Recommendation Service**: Python 3.9+, Flask, NumPy, Pandas, scikit-surprise, SciPy.

---

## Hướng Dẫn Cài Đặt & Chạy Dự Án

### Yêu Cầu Chuẩn Bị
* **Node.js** (Phiên bản >= 16.x)
* **Python** (Phiên bản >= 3.9)
* **MySQL Server** (Khuyên dùng XAMPP, Laragon hoặc MySQL Server cài độc lập)

---

### BƯỚC 1: Khởi Tạo Cơ Sở Dữ Liệu MySQL

1. Mở phần mềm quản lý MySQL (XAMPP/Laragon) và khởi động **MySQL Database**.
2. Tạo một cơ sở dữ liệu mới trống tên là: `online_learning_db`.
3. Vào thư mục `backend`, tạo file `.env` từ file mẫu `.env.example` và thiết lập cấu hình kết nối MySQL phù hợp với máy của bạn:
   ```env
   PORT=5000
   MYSQL_HOST=localhost
   MYSQL_USER=root
   MYSQL_PASSWORD=          # Nhập mật khẩu MySQL của bạn ở đây (để trống nếu dùng XAMPP mặc định)
   MYSQL_DATABASE=online_learning_db
   ```
4. Mở Terminal tại thư mục `backend/` và chạy lệnh sau để tự động tạo cấu trúc bảng và nhập dữ liệu mẫu ban đầu:
   ```bash
   node init-db.js
   ```

---

### BƯỚC 2: Khởi Chạy Python Recommendation Service (Terminal 1)

1. Mở Terminal mới, di chuyển vào thư mục dịch vụ khuyến nghị:
   ```bash
   cd recommendation-system
   ```
2. Tạo và kích hoạt môi trường ảo Python (Virtual Environment):
   * **Windows**:
     ```bash
     python -m venv venv
     .\venv\Scripts\activate
     ```
   * **macOS/Linux**:
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```
3. Cài đặt các thư viện cần thiết:
   ```bash
   pip install -r requirements.txt
   ```
4. Huấn luyện mô hình lần đầu tiên từ dữ liệu mẫu trong DB:
   ```bash
   python retrain_model.py
   ```
5. Khởi động Flask API Server:
   ```bash
   python app.py
   ```
   *(Server sẽ chạy tại địa chỉ: `http://localhost:8000`)*

---

### BƯỚC 3: Khởi Chạy Node.js Backend Server (Terminal 2)

1. Mở Terminal mới, di chuyển vào thư mục backend:
   ```bash
   cd backend
   ```
2. Cài đặt các gói thư viện Node.js:
   ```bash
   npm install
   ```
3. Khởi chạy server ở chế độ phát triển (Development Mode):
   ```bash
   npm run dev
   ```
   *(Server Backend sẽ hoạt động tại địa chỉ: `http://localhost:5000`)*

---

### BƯỚC 4: Khởi Chạy React Frontend (Terminal 3)

1. Mở Terminal mới, di chuyển vào thư mục frontend:
   ```bash
   cd frontend
   ```
2. Cài đặt các gói thư viện Frontend:
   ```bash
   npm install
   ```
3. Khởi chạy ứng dụng:
   ```bash
   npm start
   ```
   *(Trình duyệt sẽ tự động mở trang web tại địa chỉ: `http://localhost:3000`)*

---

## Tài Khoản Đăng Nhập Mặc Định

### 1. Tài khoản Quản trị viên (Admin)
* **Email**: `admin@gmail.com`
* **Mật khẩu**: `123456`
* **Đường dẫn quản trị**: Truy cập trực tiếp tại nút "Quản lý" ở góc trên cùng hoặc qua đường dẫn `/admin`.

### 2. Tài khoản Nhân viên (Staff)
* **Email**: `staff@gmail.com`
* **Mật khẩu**: `123456`
* **Quyền hạn**: Có quyền quản lý toàn bộ các danh mục nghiệp vụ (ngành học, khóa học, đánh giá, đăng ký, học viên) nhưng không có quyền xem hay thao tác ở mục Quản lý khuyến nghị hệ thống.

### 3. Tài khoản Học viên mẫu (Student)
* **Tài khoản mặc định**: Email `student1@gmail.com` / Mật khẩu `123456`.
* **Tài khoản thực nghiệm Ngoại ngữ (User 7 & 8)**:
  * **Nguyễn An**: Email `hocvien_hung@example.com` / Mật khẩu `123456`. (Hồ sơ thực nghiệm: Chỉ đăng ký/đánh giá *Tiếng Anh giao tiếp* & *TOEIC* để nhận gợi ý chính xác khóa *Tiếng Nhật N5*).
  * **Lê Thu Thảo**: Email `hocvien_huong@example.com` / Mật khẩu `123456`. (Hồ sơ thực nghiệm tương tự Nguyễn An).
* *(Bạn cũng có thể tự tạo tài khoản mới ngay trên giao diện Đăng ký để thử nghiệm giải quyết Cold-start)*

---

## Cấu Trúc Thư Mục Dự Án

```
├── frontend/              # Giao diện người dùng (React, TypeScript, TailwindCSS)
├── backend/               # Máy chủ API chính (Node.js, Express, MySQL)
│   ├── src/               # Thư mục chứa mã nguồn backend
│   ├── uploads/           # Thư mục lưu trữ hình ảnh khóa học đã tải lên (bền vững)
│   └── init-db.js         # Script tạo cơ sở dữ liệu mẫu ban đầu
├── recommendation-system/ # Dịch vụ khuyến nghị AI (Python, Flask, SVD)
│   ├── app.py             # Server API Flask
│   ├── retrain_model.py   # Script chạy huấn luyện mô hình SVD độc lập
│   └── requirements.txt   # File danh sách các thư viện Python
└── README.md              # File hướng dẫn dự án này
```

---

## Khắc Phục Lỗi Thường Gặp (Troubleshooting)

| Lỗi thường gặp | Nguyên nhân | Cách khắc phục |
| :--- | :--- | :--- |
| **Không hiển thị khóa học gợi ý** | Python Service chưa được chạy hoặc chưa huấn luyện. | Chạy `python app.py` trong thư mục `recommendation-system`. |
| **Không tải được ảnh khóa học** | Cổng Backend chưa đúng hoặc thư mục uploads trống. | Đảm bảo backend đang chạy ở cổng 5000 và ảnh đã có sẵn trong `backend/uploads`. |
| **Lỗi Connection Refused MySQL** | Dịch vụ MySQL chưa bật hoặc sai cổng/mật khẩu trong file `.env`. | Bật MySQL trên XAMPP/Laragon và kiểm tra lại thông tin mật khẩu trong file `backend/.env`. |
| **Lỗi thư viện scikit-surprise** | Không cài đặt được bằng pip thông thường trên Windows. | Bạn cần cài đặt [Microsoft C++ Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/) trước khi chạy lệnh `pip install`. |

---
Chúc bạn thực hiện chạy thử dự án và báo cáo đồ án tốt nghiệp thành công!
