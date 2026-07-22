-- =============================================================
-- HỆ THỐNG QUẢN LÝ KHÓA HỌC TRỰC TUYẾN - TIẾNG VIỆT
-- =============================================================

DROP DATABASE IF EXISTS online_learning_db;
CREATE DATABASE online_learning_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE online_learning_db;

-- =============================================================
-- 1. BẢNG NGƯỜI DÙNG
-- =============================================================
CREATE TABLE users (
  user_id INT PRIMARY KEY AUTO_INCREMENT,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone_number VARCHAR(20),
  avatar_url VARCHAR(500),
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin', 'staff') DEFAULT 'user',
  status ENUM('active', 'locked') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role),
  INDEX idx_status (status)
);

-- =============================================================
-- 2. BẢNG NGÀNH HỌC 
-- =============================================================
CREATE TABLE majors (
  major_id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL UNIQUE,
  description LONGTEXT,
  icon VARCHAR(50),
  image_url VARCHAR(500), -- Thêm trường này để lưu file ảnh upload từ admin
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_name (name)
);

-- =============================================================
-- 3. BẢNG KHÓA HỌC 
-- =============================================================
CREATE TABLE courses (
  course_id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  major_id INT NOT NULL,
  difficulty ENUM('cơ bản', 'trung cấp', 'nâng cao') NOT NULL,
  description LONGTEXT NULL,
  image_url VARCHAR(500),
  duration VARCHAR(255), -- Thêm trường thời lượng khóa học (ví dụ: '1 tháng', '30 giờ')
  rating_avg DECIMAL(3, 2) DEFAULT 0,
  students_count INT DEFAULT 0,
  price DECIMAL(10, 2) DEFAULT 0,
  status ENUM('active', 'inactive') DEFAULT 'active',
  is_visible TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (major_id) REFERENCES majors(major_id) ON DELETE CASCADE,
  INDEX idx_major_id (major_id),
  INDEX idx_difficulty (difficulty),
  INDEX idx_rating (rating_avg DESC),
  INDEX idx_status (status)
);

-- =============================================================
-- 4. BẢNG ĐĂNG KÝ HỌC
-- =============================================================
CREATE TABLE enrollments (
  enrollment_id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  course_id INT NOT NULL,
  full_name VARCHAR(255),
  phone_number VARCHAR(20),
  notes LONGTEXT,
  enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  progress_percent INT DEFAULT 0,
  status ENUM('chờ xác nhận', 'đã đăng ký', 'từ chối') DEFAULT 'chờ xác nhận',
  completion_date TIMESTAMP NULL,
  UNIQUE KEY unique_enrollment (user_id, course_id),
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(course_id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_course_id (course_id),
  INDEX idx_status (status),
  INDEX idx_enrolled_at (enrolled_at DESC)
);

-- =============================================================
-- 5. BẢNG ĐÁNH GIÁ
-- =============================================================
CREATE TABLE ratings (
  rating_id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  course_id INT NOT NULL,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review LONGTEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_rating (user_id, course_id),
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(course_id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_course_id (course_id),
  INDEX idx_rating (rating DESC)
);

-- =============================================================
-- 6. BẢNG ĐỀ XUẤT
-- =============================================================
CREATE TABLE recommendations (
  recommendation_id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  course_id INT NOT NULL,
  score DECIMAL(5, 3) NOT NULL,
  recommendation_type ENUM('phổ biến', 'cộng tác', 'nội dung') DEFAULT 'phổ biến',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_recommendation (user_id, course_id),
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(course_id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_score (score DESC)
);

-- =============================================================
-- 7. BẢNG KHÓA HỌC YÊU THÍCH
-- =============================================================
CREATE TABLE favorites (
  favorite_id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  course_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_favorite (user_id, course_id),
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (course_id) REFERENCES courses(course_id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id)
);


-- =============================================================
-- CHÈN DỮ LIỆU MẪU
-- =============================================================

-- 1. THÊM NGƯỜI DÙNG (Tất cả tài khoản đều có mật khẩu mã hóa là: password123)
INSERT INTO users (full_name, email, phone_number, password_hash, role) VALUES
('Nguyễn Văn A', 'nguyenvana@example.com', '0987654321', '$2b$10$YixjNvZCUlZ5QxM8OJQxdO.XlSB8jNOYXfLe3.YzF2BhxA.2TL0Jy', 'user'),
('Trần Thị B', 'tranthib@example.com', '0912345678', '$2b$10$YixjNvZCUlZ5QxM8OJQxdO.XlSB8jNOYXfLe3.YzF2BhxA.2TL0Jy', 'user'),
('Lê Văn C', 'levanc@example.com', '0934567890', '$2b$10$YixjNvZCUlZ5QxM8OJQxdO.XlSB8jNOYXfLe3.YzF2BhxA.2TL0Jy', 'user'),
('Tiêu Anh Huy', 'admin@gmail.com', '0794755447', '$2a$10$0m7AXPTUU1F0vaSLuHtcYuHsZ1o4gqNiPh3XxwsopeMjyWLlHe/QS', 'admin');

-- 2. THÊM NGÀNH HỌC (Đã bổ sung dữ liệu trống cho image_url)
INSERT INTO majors (name, description, icon, image_url) VALUES
('Công nghệ thông tin', 'Các khóa học về lập trình, phát triển phần mềm, cơ sở dữ liệu', '💻', NULL),
('Khoa học dữ liệu', 'Phân tích dữ liệu, machine learning, trí tuệ nhân tạo', '📊', NULL),
('Thiết kế đồ họa', 'Thiết kế UI/UX, sáng tạo đồ họa, hình ảnh', '🎨', NULL),
('Kinh doanh', 'Marketing, quản trị kinh doanh, kỹ năng bán hàng', '💼', NULL),
('Ngoại ngữ', 'Tiếng Anh, tiếng Nhật, tiếng Hàn', '🌍', NULL),
('Phát triển ứng dụng di động', 'Flutter, React Native, Android, iOS', '📱', NULL);

-- 3. THÊM KHÓA HỌC - CÔNG NGHỆ THÔNG TIN (major_id = 1) (Đã thêm giá trị duration mẫu là '1 tháng')
INSERT INTO courses (title, major_id, difficulty, description, image_url, duration, rating_avg, students_count, price) VALUES
('Python cơ bản', 1, 'cơ bản', 'Học Python từ đầu, các khái niệm cơ bản, cú pháp, biến và các loại dữ liệu.', 'https://images.unsplash.com/photo-1526374965328-7f5ae4e8b12b?w=500', '1 tháng', 4.8, 250, 499000),
('Python nâng cao', 1, 'nâng cao', 'OOP, xử lý file, đa luồng, trực quan hóa dữ liệu với Python.', 'https://images.unsplash.com/photo-1526374965328-7f5ae4e8b12b?w=500', '1 tháng', 4.7, 150, 699000),
('Java cơ bản', 1, 'cơ bản', 'Khóa học Java cho người mới bắt đầu, từ cú pháp cơ bản đến OOP.', 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=500', '1 tháng', 4.6, 180, 549000),
('Lập trình C#', 1, 'trung cấp', 'C# và .NET framework, phát triển ứng dụng desktop và web.', 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=500', '1 tháng', 4.7, 120, 599000),
('ReactJS', 1, 'trung cấp', 'Học React, hooks, contexst API, xây dựng ứng dụng web hiện đại.', 'https://images.unsplash.com/photo-1633356122544-f134324ef6db?w=500', '1 tháng', 4.9, 300, 699000),
('NodeJS', 1, 'trung cấp', 'Backend với Node.js, Express, REST API, xử lý cơ sở dữ liệu.', 'https://images.unsplash.com/photo-1550439062-6e01b1a7cfbb?w=500', '1 tháng', 4.8, 200, 649000),
('MySQL', 1, 'cơ bản', 'Thiết kế cơ sở dữ liệu, SQL, truy vấn, tối ưu hóa.', 'https://images.unsplash.com/photo-1573535407845-d1fed5da245f?w=500', '1 tháng', 4.7, 220, 449000),
('Cấu trúc dữ liệu và giải thuật', 1, 'nâng cao', 'Các cấu trúc dữ liệu, giải thuật, độ phức tạp thời gian.', 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=500', '1 tháng', 4.9, 100, 799000),
('Machine Learning', 1, 'nâng cao', 'Thuật toán ML, Scikit-learn, TensorFlow cơ bản.', 'https://images.unsplash.com/photo-1526374965328-7f5ae4e8b12b?w=500', '1 tháng', 4.8, 140, 899000),
('Trí tuệ nhân tạo cơ bản', 1, 'nâng cao', 'Giới thiệu AI, neural networks, ứng dụng thực tế.', 'https://images.unsplash.com/photo-1526374965328-7f5ae4e8b12b?w=500', '1 tháng', 4.7, 110, 849000);

-- 4. THÊM KHÓA HỌC - KHOA HỌC DỮ LIỆU (major_id = 2)
INSERT INTO courses (title, major_id, difficulty, description, image_url, duration, rating_avg, students_count, price) VALUES
('Pandas cho người mới', 2, 'cơ bản', 'Thư viện Pandas, xử lý dữ liệu, làm sạch dữ liệu.', 'https://images.unsplash.com/photo-1573535407845-d1fed5da245f?w=500', '1 tháng', 4.8, 180, 549000),
('Phân tích dữ liệu', 2, 'trung cấp', 'Kỹ thuật phân tích, thống kê, trích xuất thông tin từ dữ liệu.', 'https://images.unsplash.com/photo-1557821552-17105176677c?w=500', '1 tháng', 4.7, 120, 649000),
('Trực quan hóa dữ liệu', 2, 'trung cấp', 'Matplotlib, Seaborn, tạo biểu đồ, trực quan hóa dữ liệu.', 'https://images.unsplash.com/photo-1557821552-17105176677c?w=500', '1 tháng', 4.8, 100, 599000),
('Power BI', 2, 'trung cấp', 'Business Intelligence, Power BI, Dashboard, báo cáo dữ liệu.', 'https://images.unsplash.com/photo-1557821552-17105176677c?w=500', '1 tháng', 4.6, 90, 699000),
('Deep Learning', 2, 'nâng cao', 'Mạng nơ-ron sâu, TensorFlow, Keras, xử lý ảnh và văn bản.', 'https://images.unsplash.com/photo-1526374965328-7f5ae4e8b12b?w=500', '1 tháng', 4.9, 70, 999000);

-- 5. THÊM KHÓA HỌC - THIẾT KẾ ĐỒ HỌA (major_id = 3)
INSERT INTO courses (title, major_id, difficulty, description, image_url, duration, rating_avg, students_count, price) VALUES
('UI/UX Design', 3, 'cơ bản', 'Nguyên tắc thiết kế, UX research, wireframe, prototype.', 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=500', '1 tháng', 4.8, 160, 549000),
('Figma', 3, 'cơ bản', 'Công cụ Figma, thiết kế giao diện, collaborative design.', 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=500', '1 tháng', 4.7, 140, 449000),
('Photoshop', 3, 'trung cấp', 'Adobe Photoshop, chỉnh sửa ảnh, thiết kế đồ họa.', 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=500', '1 tháng', 4.6, 130, 599000),
('Illustrator', 3, 'trung cấp', 'Adobe Illustrator, vẽ vector, thiết kế logo.', 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=500', '1 tháng', 4.7, 100, 599000);

-- 6. THÊM KHÓA HỌC - KINH DOANH (major_id = 4)
INSERT INTO courses (title, major_id, difficulty, description, image_url, duration, rating_avg, students_count, price) VALUES
('Marketing căn bản', 4, 'cơ bản', 'Chiến lược marketing, phân tích thị trường, kế hoạch marketing.', 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500', '1 tháng', 4.7, 200, 449000),
('Marketing số', 4, 'trung cấp', 'Digital marketing, quảng cáo online, SEO, SEM, social media.', 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500', '1 tháng', 4.8, 180, 649000),
('Quản trị dự án', 4, 'trung cấp', 'Quản lý dự án, agile, scrum, kỹ năng lãnh đạo.', 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500', '1 tháng', 4.6, 120, 699000),
('Kỹ năng bán hàng', 4, 'cơ bản', 'Kỹ năng sales, giao dịch, khách hàng, đàm phán.', 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500', '1 tháng', 4.5, 100, 399000);

-- 7. THÊM KHÓA HỌC - NGOẠI NGỮ (major_id = 5)
INSERT INTO courses (title, major_id, difficulty, description, image_url, duration, rating_avg, students_count, price) VALUES
('Tiếng Anh giao tiếp', 5, 'cơ bản', 'Giao tiếp hàng ngày, phát âm, từ vựng, ngữ pháp cơ bản.', 'https://images.unsplash.com/photo-1453928582063-236971520974?w=500', '1 tháng', 4.8, 300, 399000),
('TOEIC', 5, 'trung cấp', 'Chuẩn bị kỳ thi TOEIC, các kỹ năng reading, listening.', 'https://images.unsplash.com/photo-1453928582063-236971520974?w=500', '1 tháng', 4.7, 200, 549000),
('IELTS', 5, 'nâng cao', 'Chuẩn bị IELTS, speaking, writing, reading, listening.', 'https://images.unsplash.com/photo-1453928582063-236971520974?w=500', '1 tháng', 4.8, 150, 699000),
('Tiếng Nhật N5', 5, 'cơ bản', 'Hiragana, katakana, kanji cơ bản, giao tiếp sơ cấp.', 'https://images.unsplash.com/photo-1453928582063-236971520974?w=500', '1 tháng', 4.6, 120, 449000),
('Tiếng Hàn sơ cấp', 5, 'cơ bản', 'Hangul, từ vựng, ngữ pháp Hàn Quốc cơ bản.', 'https://images.unsplash.com/photo-1453928582063-236971520974?w=500', '1 tháng', 4.7, 100, 429000);

-- 8. THÊM KHÓA HỌC - PHÁT TRIỂN ỨNG DỤNG DI ĐỘNG (major_id = 6)
INSERT INTO courses (title, major_id, difficulty, description, image_url, duration, rating_avg, students_count, price) VALUES
('Flutter', 6, 'trung cấp', 'Phát triển ứng dụng di động với Flutter, Dart.', 'https://images.unsplash.com/photo-1512941691920-25bef6c26e21?w=500', '1 tháng', 4.8, 140, 699000),
('React Native', 6, 'trung cấp', 'Phát triển mobile cross-platform với React Native.', 'https://images.unsplash.com/photo-1512941691920-25bef6c26e21?w=500', '1 tháng', 4.7, 130, 699000),
('Android Java', 6, 'trung cấp', 'Phát triển ứng dụng Android với Java, Android Studio.', 'https://images.unsplash.com/photo-1512941691920-25bef6c26e21?w=500', '1 tháng', 4.6, 110, 649000),
('Swift iOS', 6, 'trung cấp', 'Phát triển ứng dụng iOS với Swift, Xcode.', 'https://images.unsplash.com/photo-1512941691920-25bef6c26e21?w=500', '1 tháng', 4.7, 100, 699000);

-- 9. THÊM DỮ LIỆU ĐĂNG KÝ & ĐÁNH GIÁ
INSERT INTO enrollments (user_id, course_id, progress_percent, status) VALUES
(2, 1, 45, 'đã đăng ký'),
(2, 6, 80, 'đã đăng ký'),
(2, 25, 100, 'đã đăng ký'),
(3, 5, 30, 'đã đăng ký'),
(3, 15, 0, 'đã đăng ký'),
(4, 2, 60, 'đã đăng ký');

INSERT INTO ratings (user_id, course_id, rating, review) VALUES
(2, 1, 5, 'Khóa học tuyệt vời, giáo viên dạy rất dễ hiểu!'),
(2, 6, 5, 'Nội dung thực tế, dự án hay, rất hữu ích.'),
(2, 25, 4, 'Tốt nhưng cần thêm bài tập thực hành.'),
(3, 5, 5, 'React học rất kỹ, ví dụ rõ ràng.'),
(4, 2, 4, 'Khóa học chất lượng, nên học để nâng kỹ năng.');

-- 10. THÊM KHÓA HỌC YÊU THÍCH MẪU
INSERT INTO favorites (user_id, course_id) VALUES
(2, 5),
(2, 6),
(3, 1),
(3, 16);

-- 11. BẢNG GIẢNG VIÊN (INSTRUCTORS TABLE)
CREATE TABLE IF NOT EXISTS instructors (
  instructor_id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  title VARCHAR(255) NOT NULL,
  specialty VARCHAR(255),
  email VARCHAR(255),
  phone VARCHAR(20),
  bio LONGTEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO instructors (name, title, specialty, email, phone, bio) VALUES
('TS. Lê Mạnh Hùng', 'Tiến sĩ Khoa học Máy tính', 'Python, Machine Learning & Trí tuệ nhân tạo', 'hung.le@onlinelearning.edu.vn', '0912.345.678', 'Tiến sĩ Khoa học Máy tính với 12 năm kinh nghiệm giảng dạy và phát triển các hệ thống Python quy mô lớn. Cựu kỹ sư phần mềm cao cấp tại tập đoàn công nghệ đa quốc gia.'),
('ThS. Trần Hoàng Nam', 'Thạc sĩ Kỹ thuật Phần mềm', 'ReactJS, NodeJS & Fullstack Development', 'nam.tran@onlinelearning.edu.vn', '0988.765.432', 'Chuyên gia phát triển ứng dụng web với hơn 8 năm kinh nghiệm thực chiến trong các dự án quy mô lớn cho thị trường Mỹ và Nhật. Fullstack Tech Lead tại công ty công nghệ phần mềm hàng đầu.'),
('Cô Nguyễn Thu Thủy', 'Thạc sĩ Giảng dạy tiếng Anh (TESOL)', 'IELTS, TOEIC & Tiếng Anh giao tiếp', 'thuy.nguyen@onlinelearning.edu.vn', '0909.123.456', 'Thạc sĩ TESOL tại Đại học Melbourne (Australia). Giảng viên ngôn ngữ kỳ cựu với hơn 7 năm kinh nghiệm luyện thi, giúp hàng ngàn học viên đạt mục tiêu ngôn ngữ.'),
('ThS. Nguyễn Văn Bình', 'Thạc sĩ Quản trị Kinh doanh & UI/UX', 'Thiết kế đồ họa, UI/UX & Marketing', 'binh.nguyen@onlinelearning.edu.vn', '0933.456.789', 'Thạc sĩ với hơn 10 năm kinh nghiệm trong ngành thiết kế và kinh doanh. Giảng viên tâm huyết, đã đào tạo hơn 15,000 học viên trực tuyến và trực tiếp tại các viện công nghệ uy tín.');