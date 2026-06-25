# 🎯 Hướng dẫn nhanh - Hệ thống Đề xuất Khóa học

## 5 bước để chạy toàn bộ hệ thống

### Bước 1️⃣: Database
```bash
# MySQL Workbench hoặc MySQL Client
mysql -u root -p

# Chạy:
source d:/DoAnTotNghiep_AnhHuy_DA22TTA_110122007/database/schema.sql;
```

✓ Bảng: users, courses, enrollments, ratings, recommendations

---

### Bước 2️⃣: Backend (Terminal 1)
```bash
cd D:\DoAnTotNghiep_AnhHuy_DA22TTA_110122007\backend
npm run dev
```

✓ Chạy trên port 5000

---

### Bước 3️⃣: Python Service (Terminal 2)
```bash
cd D:\DoAnTotNghiep_AnhHuy_DA22TTA_110122007\backend\recommendation
pip install -r requirements.txt
python app.py
```

✓ Chạy trên port 8000

---

### Bước 4️⃣: Frontend (Terminal 3)
```bash
cd D:\DoAnTotNghiep_AnhHuy_DA22TTA_110122007\frontend
npm start
```

✓ Chạy trên port 3000

---

### Bước 5️⃣: Kiểm tra

#### 5.1 Database có sample data
```bash
curl http://localhost:5000/api/courses
```

#### 5.2 Popular courses (không cần login)
```bash
curl http://localhost:5000/api/recommendations/popular
```

#### 5.3 Similar courses
```bash
curl http://localhost:5000/api/recommendations/similar/1
```

#### 5.4 Truy cập frontend
```
http://localhost:3000
```

---

## 🔄 Workflow

### Người dùng mới (không ratings)
```
1. Vào trang chủ
   → Thấy "⭐ Khóa học phổ biến" (Popular Courses)
2. Vào chi tiết khóa học
   → Thấy "🔗 Khóa học liên quan" (Similar Courses)
3. Đăng ký khóa học
   → Lưu vào bảng enrollments
```

### Người dùng có lịch sử (có ratings)
```
1. Đánh giá khóa học
   → Lưu vào bảng ratings
   → Python model train lại
2. Xem recommendations
   → Backend gọi Python service
   → Python dùng SVD để dự đoán
   → Hiển thị Top 10 khóa học phù hợp
```

---

## 📝 Test Cases

### Test 1: Popular Courses
```bash
# Chưa đăng nhập → Popular Courses
http://localhost:3000
```

### Test 2: Personalized Recommendations
```bash
# Đăng nhập với sample user
Email: john@example.com
Password: password123 (hash có sẵn)

# Xem My Learning
# → Thấy "🎯 Bạn có thể thích"
```

### Test 3: Thêm rating
```bash
# Vào chi tiết khóa học
# Đánh giá và comment
# Xem recommendations update lại
```

### Test 4: Similar Courses
```bash
# Vào bất kỳ khóa học nào
# Cuộn xuống → "🔗 Khóa học liên quan"
# Hiển thị 5 khóa học tương tự
```

---

## 🔧 Cấu hình chính

### Backend (.env)
```env
PORT=5000
MYSQL_PASSWORD=123456
PYTHON_API_URL=http://localhost:8000
```

### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### Python (.env)
```env
MYSQL_PASSWORD=123456
PYTHON_PORT=8000
```

---

## 📂 File cấu trúc

```
backend/
├── src/
│   ├── routes/recommendationRoutes.js ✓
│   ├── controllers/RecommendationController.js ✓
│   └── ...
├── recommendation/ ✓ (NEW)
│   ├── app.py ✓
│   ├── recommendation_engine.py ✓
│   ├── database.py ✓
│   ├── config.py ✓
│   ├── train_model.py ✓
│   └── requirements.txt ✓

frontend/src/
├── components/
│   ├── RecommendedCourses.jsx ✓ (NEW)
│   ├── SimilarCourses.jsx ✓ (NEW)
│   └── ...
├── pages/
│   ├── CoursesPage.tsx ✓ (Updated)
│   ├── CourseDetailPage.tsx ✓ (Updated)
│   ├── MyLearningPage.tsx ✓ (Updated)
│   └── ...
```

---

## 🎯 Kết quả mong đợi

### Trang chủ (/)
```
┌─────────────────────────┐
│ 💡 Khóa học phổ biến   │
│ (hoặc recommendations)  │
│ [10 khóa học Popular]  │
└─────────────────────────┘
```

### Chi tiết khóa học (/courses/1)
```
Khóa học liên quan (5 khóa học):
[Course A] [Course B] [Course C]

Bạn có thể thích (5 khóa học):
[Course X] [Course Y] [Course Z]
```

### My Learning (/my-learning)
```
Khóa học của bạn:
[Enrolled Courses]

Bạn có thể thích (6 khóa học):
[Recommendations]
```

---

## ⚡ Performance Tips

- Python service cache model trong memory
- Frontend fetch recommendations khi component mount
- Backend timeout 5s nếu Python service chậm

---

## 🆘 Thường gặp

| Vấn đề | Giải pháp |
|--------|---------|
| Python không kết nối MySQL | Kiểm tra password = 123456 |
| Frontend không hiển thị | Kiểm tra DevTools console |
| Backend chậm | Python service chưa chạy? |
| Recommendations rỗng | User chưa có ratings |

---

## ✨ Tiếp theo

- [ ] Thêm caching (Redis)
- [ ] Implement model versioning
- [ ] Add A/B testing
- [ ] Deploy to production

---

**Ready? Let's go! 🚀**
