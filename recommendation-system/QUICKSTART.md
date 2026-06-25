# 🚀 Khởi Động Nhanh Recommendation System

## 3 Bước để Chạy Hệ Thống

### Bước 1️⃣: Khởi động Python Recommendation Service (Port 8000)

```bash
cd recommendation-system

# Tạo virtual environment (lần đầu)
python -m venv venv

# Kích hoạt virtualenv
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Cài dependencies
pip install -r requirements.txt

# Cấu hình .env (copy từ .env.example)
copy .env.example .env
# Hoặc chỉnh sửa trực tiếp .env với thông tin database

# Retrain model từ dữ liệu ratings
python retrain_model.py

# ✅ Nhập dữ liệu ratings nếu chưa có:
# MySQL: INSERT INTO ratings (user_id, course_id, rating) VALUES (...)

# Chạy Flask server
python app.py
# 🎯 Output: Running on http://0.0.0.0:8000
```

✅ **Python Service sẵn sàng** - Nghe port 8000

---

### Bước 2️⃣: Khởi động Backend Node.js (Port 3000)

```bash
# Mở Terminal mới
cd backend

# Cài dependencies
npm install

# Chạy backend
npm start
# 🎯 Output: Server running on http://localhost:3000
```

✅ **Backend sẵn sàng** - Nghe port 3000, kết nối Python service port 8000

---

### Bước 3️⃣: Khởi động Frontend React (Port 3000)

```bash
# Mở Terminal mới
cd frontend

# Cài dependencies
npm install

# Chạy frontend
npm start
# 🎯 Output: Compiled successfully!
# Tự động mở browser tại http://localhost:3000
```

✅ **Frontend sẵn sàng** - Chạy tại http://localhost:3000

---

## Kiểm Tra Hệ Thống

### 1. Kiểm tra Python Service
```bash
curl http://localhost:8000/health

# Response:
# {
#   "status": "healthy",
#   "message": "Recommendation service is running",
#   "model_loaded": true
# }
```

### 2. Kiểm tra Backend Node.js
```bash
# Terminal:
curl http://localhost:3000/api/recommendations/popular

# Response: Popular courses list
```

### 3. Kiểm tra Frontend
```
Open: http://localhost:3000
Trang chủ → Xem khóa học được đề xuất
```

---

## Test Flow

### Test 1: Xem Khóa Học Phổ Biến (Không cần đăng nhập)
```
1. Mở http://localhost:3000
2. Xem "Khóa học được đề xuất cho bạn"
3. Kỳ vọng: Khóa học có rating cao nhất + đăng ký nhiều nhất
```

### Test 2: Xem Khóa Học Được Đề Xuất Cá Nhân (Cần đăng nhập)
```
1. Đăng nhập với tài khoản có lịch sử học tập
2. Dashboard User → Xem khóa học được đề xuất
3. Kỳ vọng: Khóa học dự đoán dựa trên tính toán SVD
4. Thử đăng nhập user không có lịch sử
   → Fallback về phổ biến
```

### Test 3: Xem Khóa Học Liên Quan (Content-based)
```
1. Vào chi tiết khóa học bất kỳ
2. Cuộn xuống → Xem "Khóa học liên quan"
3. Kỳ vọng: Khóa học cùng major + độ khó gần nhất
```

---

## Dữ Liệu Tăng Thêm (Optional)

### Thêm Ratings để Model Huấn Luyện Tốt Hơn

```sql
-- Đăng nhập MySQL
mysql -u root -p online_learning

-- Thêm ratings mẫu
INSERT INTO ratings (user_id, course_id, rating, review) VALUES
(1, 1, 5, 'Khóa học rất tốt'),
(1, 2, 4, 'Nội dung hữu ích'),
(1, 3, 5, 'Giáo viên dạy rất tốt'),
(2, 1, 4, 'Bình thường'),
(2, 4, 5, 'Tuyệt vời'),
(2, 5, 3, 'Có thể tốt hơn'),
(3, 2, 5, 'Recommend cho bạn bè'),
(3, 5, 4, 'Hơi khó nhưng hay'),
(3, 6, 5, 'Perfect'),
(4, 1, 5, 'A+++');

-- Retrain model
-- Terminal: python retrain_model.py
```

---

## Troubleshooting

### ❌ Lỗi: "Connection refused at localhost:8000"
```bash
# Kiểm tra Python service
ps aux | grep python  # macOS/Linux
Get-Process python    # Windows

# Hoặc test curl:
curl http://localhost:8000/health

# Giải pháp: Chạy lại python app.py
```

### ❌ Lỗi: "Module not found: recommendation_service"
```bash
# Kiểm tra working directory
cd recommendation-system
pwd  # Phải là .../recommendation-system

# Chạy lại:
python app.py
```

### ❌ Lỗi: "DatabaseError: connection refused"
```bash
# Khởi động MySQL
# macOS:
mysql.server start
# Windows:
net start MySQL80
# Linux:
sudo systemctl start mysql
```

### ❌ Lỗi: "Model not loaded"
```bash
# Retrain model
python retrain_model.py

# Hoặc kiểm tra ratings data
mysql -u root -p -e "SELECT COUNT(*) FROM online_learning.ratings;"
```

### ❌ Frontend không thấy recommendations
```
1. Mở Developer Console (F12)
2. Network tab → Kiểm tra /api/recommendations/* requests
3. Application tab → Check localStorage (auth token)
4. Xem backend logs: npm start
5. Xem Python logs: recommendation_service.log
```

---

## Chạy Vào Lần Thứ 2+

```bash
# Giả sử venv + model đã có từ lần trước

# Terminal 1:
cd recommendation-system && source venv/bin/activate && python app.py

# Terminal 2:
cd backend && npm start

# Terminal 3:
cd frontend && npm start
```

---

## Logs & Debugging

### Python Logs
```bash
tail -f recommendation-system/recommendation_service.log
```

### Backend Logs
```bash
# Terminal chạy npm start hiển thị logs
# Hoặc xem: backend/logs/server.log
```

### Frontend Logs
```
F12 → Console Tab → Xem errors
```

---

## Performance Tips

1. **Retrain Model mỗi tuần**
   ```bash
   # Cron job (macOS/Linux)
   0 2 * * 0 cd /path/to/recommendation-system && python retrain_model.py
   ```

2. **Monitor Model Size**
   ```bash
   ls -lh recommendation-system/model.pkl
   # Nếu > 50MB → Adjust SVD_N_FACTORS
   ```

3. **Database Indexes**
   ```sql
   ALTER TABLE ratings ADD INDEX idx_user_course (user_id, course_id);
   ALTER TABLE enrollments ADD INDEX idx_user_id (user_id);
   ```

---

## Chi Tiết Xem

- 📘 [SETUP.md](./SETUP.md) - Tài liệu chi tiết
- 📄 [requirement.txt](./requirements.txt) - Python dependencies
- 🔧 [app.py](./app.py) - Flask API routes
- 🎯 [recommendation_service.py](./recommendation_service.py) - SVD implementation

---

✅ **Hệ thống sẵn sàng!** Enjoy recommendations 🎉
