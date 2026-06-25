# 🚀 Hệ thống Đề xuất Khóa học Thông minh - Hướng dẫn Triển khai

## 📋 Tổng quan

Hệ thống này cung cấp một giải pháp đề xuất khóa học đầy đủ với:

- **Hybrid Recommendation System**: Kết hợp Popular Courses, SVD Collaborative Filtering, và Content-based Similar Courses
- **Backend API**: Node.js/Express với các endpoint recommendations
- **Python Recommendation Engine**: Flask service với Surprise SVD model
- **Frontend Components**: React components tích hợp recommendations

## 🏗️ Kiến trúc

```
Frontend (React)
    ↓
Backend API (Node.js/Express)
    ↓
Python Recommendation Service (Flask)
    ↓
MySQL Database
```

## 📦 Công nghệ

### Backend
- Node.js + Express 4
- MySQL2/promise
- JWT Authentication
- Axios

### Python Service
- Flask 3.0.3
- Surprise (Collaborative Filtering)
- Pandas
- PyMySQL

### Frontend
- React 18 + TypeScript
- Bootstrap 5
- Axios

## 🛠️ Cài đặt

### 1️⃣ Database Setup

```bash
# Mở MySQL Workbench hoặc MySQL Client
mysql -u root -p

# Chạy schema
source d:/DoAnTotNghiep_AnhHuy_DA22TTA_110122007/database/schema.sql;
```

**Kiểm tra:**
```sql
USE online_learning_db;
SHOW TABLES;
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM courses;
```

### 2️⃣ Backend Setup

```bash
cd backend

# Cài đặt dependencies
npm install

# Kiểm tra .env
cat .env
# Nội dung:
# PORT=5000
# MYSQL_HOST=localhost
# MYSQL_USER=root
# MYSQL_PASSWORD=123456
# MYSQL_DATABASE=online_learning_db
# JWT_SECRET=change_me
# PYTHON_API_URL=http://localhost:8000

# Chạy server
npm run dev
```

**Kiểm tra Backend:**
```bash
curl http://localhost:5000/api/health
```

### 3️⃣ Python Recommendation Service

```bash
cd backend/recommendation

# Tạo virtual environment (tùy chọn)
python -m venv venv
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Cài đặt dependencies
pip install -r requirements.txt

# Chạy service
python app.py
```

**Kiểm tra Python Service:**
```bash
curl http://localhost:8000/health
curl http://localhost:8000/recommend/2
```

### 4️⃣ Frontend Setup

```bash
cd frontend

# Cài đặt dependencies
npm install

# Chạy frontend
npm start
```

Mở http://localhost:3000 trong browser.

## 📡 API Endpoints

### Authentication
```bash
POST /api/auth/register
POST /api/auth/login
```

### Courses
```bash
GET /api/courses
GET /api/courses/:id
GET /api/courses?search=Python&category=Backend&difficulty=beginner
```

### Enrollments
```bash
GET /api/enrollments (user's enrollments)
POST /api/enrollments (enroll in course)
```

### Ratings
```bash
POST /api/ratings (submit rating)
```

### **Recommendations** ⭐
```bash
# Popular courses (public)
GET /api/recommendations/popular?limit=10

# Personalized recommendations (protected)
GET /api/recommendations/:userId?limit=10

# Similar courses (content-based)
GET /api/recommendations/similar/:courseId?limit=5
```

## 🎯 Luồng Đề xuất

### Trường hợp 1: User chưa đăng nhập
```
→ Hiển thị Popular Courses (dựa trên rating_avg + students_count)
```

### Trường hợp 2: User chưa có lịch sử học
```
→ Hiển thị Popular Courses
```

### Trường hợp 3: User có lịch sử (ratings/enrollments)
```
→ SVD Collaborative Filtering
→ Dự đoán rating cho tất cả khóa học
→ Top 10 khóa học có rating cao nhất
```

### Trường hợp 4: Xem chi tiết khóa học
```
→ Content-based Similar Courses
→ Tìm khóa học cùng category, difficulty gần nhất
```

## 🔄 Lưu lượng dữ liệu

### 1. Bạn đăng ký khóa học
```
POST /api/enrollments
→ Lưu vào bảng `enrollments`
```

### 2. Bạn đánh giá khóa học
```
POST /api/ratings
→ Lưu vào bảng `ratings`
→ Python service sẽ lấy dữ liệu này để train model
```

### 3. Python service train model
```
Lấy dữ liệu từ bảng `ratings`
→ Train SVD model
→ Lưu model vào `model.pkl`
```

### 4. Khi yêu cầu recommendations
```
Backend gọi Python service
→ Python dự đoán ratings
→ Trả về top 10 khóa học
→ Frontend hiển thị
```

## 🖥️ Ví dụ sử dụng

### Đăng ký
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Đăng nhập
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
# Response: { "token": "...", "user": {...} }
```

### Xem danh sách khóa học
```bash
curl http://localhost:5000/api/courses
```

### Đăng ký khóa học
```bash
curl -X POST http://localhost:5000/api/enrollments \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{"course_id": 1}'
```

### Đánh giá khóa học
```bash
curl -X POST http://localhost:5000/api/ratings \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "course_id": 1,
    "rating": 5,
    "review": "Great course!"
  }'
```

### Nhận recommendations
```bash
# Public popular courses
curl http://localhost:5000/api/recommendations/popular

# Personalized (cần token)
curl http://localhost:5000/api/recommendations/2 \
  -H "Authorization: Bearer {token}"

# Similar courses
curl http://localhost:5000/api/recommendations/similar/1
```

## 📊 Frontend UI

### Trang chủ (CoursesPage)
```
┌─────────────────────────────────────┐
│ 🎯 Khóa học được đề xuất cho bạn   │
│ [Course 1] [Course 2] [Course 3]    │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ Tất cả khóa học                     │
│ [Search] [Category] [Level]         │
│ [Course 1] [Course 2] [Course 3]    │
└─────────────────────────────────────┘
```

### Chi tiết khóa học (CourseDetailPage)
```
┌──────────────────────────┬──────────────────┐
│ Course Title             │ 🎯 Bạn có thể    │
│ Description              │    thích         │
│ [Enroll] [Rate]          │ [Course 1]       │
├──────────────────────────┤[Course 2]        │
│ 🔗 Khóa học liên quan    │[Course 3]        │
│ [Similar1] [Similar2]    │                  │
└──────────────────────────┴──────────────────┘
```

### Khóa học của tôi (MyLearningPage)
```
┌─────────────────────────────────────┐
│ Khóa học của bạn                    │
│ [Course 1 - 45%] [Course 2 - 80%]   │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ 🎯 Bạn có thể thích                │
│ [Course 1] [Course 2] [Course 3]    │
└─────────────────────────────────────┘
```

## 🐛 Troubleshooting

### Python service không chạy
```bash
# Kiểm tra Python version
python --version

# Kiểm tra MySQL connection
python -c "import pymysql; pymysql.connect(host='localhost', user='root', password='123456', database='online_learning_db')"
```

### Backend không kết nối Python service
```bash
# Kiểm tra PYTHON_API_URL trong backend/.env
cat backend/.env | grep PYTHON_API_URL

# Kiểm tra Python service đang chạy
curl http://localhost:8000/health
```

### Frontend không hiển thị recommendations
```bash
# Kiểm tra browser console cho errors
# Kiểm tra REACT_APP_API_URL
cat frontend/.env | grep REACT_APP_API_URL

# Kiểm tra backend API
curl http://localhost:5000/api/recommendations/popular
```

## 🚀 Phát triển tiếp theo

### Tối ưu hóa
- [ ] Cache recommendations (Redis)
- [ ] Batch training model (định kỳ)
- [ ] Add more features (course difficulty, duration)
- [ ] A/B testing cho recommendation algorithms

### Tính năng mới
- [ ] Collaboration filtering với multiple factors
- [ ] Context-aware recommendations (time, season)
- [ ] Social recommendations (từ bạn bè)
- [ ] Multi-language support

### Performance
- [ ] Recommendation pagination
- [ ] Model versioning
- [ ] Async model training
- [ ] CDN for course images

## 📞 Support

Nếu gặp vấn đề:
1. Kiểm tra logs ở console
2. Xem terminal output của backend/Python service
3. Kiểm tra browser DevTools
4. Kiểm tra MySQL database

## ✅ Checklist

- [x] Database schema (users, courses, enrollments, ratings)
- [x] Backend API (authentication, courses, enrollments, recommendations)
- [x] Python recommendation engine (SVD collaborative filtering)
- [x] React components (RecommendedCourses, SimilarCourses)
- [x] Frontend integration (CoursesPage, CourseDetailPage, MyLearningPage)
- [ ] Deployment (production setup)
- [ ] Monitoring (logs, metrics)
- [ ] Testing (unit, integration)

---

**Happy Learning! 🎓**
