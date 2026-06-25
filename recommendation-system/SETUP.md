# Hệ Thống Đề Xuất Khóa Học (Recommendation System)

## Tổng Quan
Hệ thống khuyến nghị Hybrid kết hợp:
- **SVD Collaborative Filtering**: Cho người dùng có lịch sử (warm-start)
- **Popular Courses**: Cho người dùng mới (cold-start)  
- **Content-Based Similar**: Khóa học liên quan với khóa học đang xem

## Kiến Trúc

```
┌─────────────────────────────────────────────────────────┐
│                   Frontend (React)                       │
│  RecommendedCourses.tsx | SimilarCourses.tsx            │
└───────────────┬─────────────────────────────────────────┘
                │ 
                ▼
┌─────────────────────────────────────────────────────────┐
│                Backend (Node.js/Express)                │
│  RecommendationController.js                            │
│  - GET /api/recommendations/popular                     │
│  - GET /api/recommendations/:userId                     │
│  - GET /api/similar-courses/:courseId                   │
└───────────────┬─────────────────────────────────────────┘
                │
                ▼
┌─────────────────────────────────────────────────────────┐
│          Python Recommendation Service                   │
│  Flask API (port 8000)                                  │
│  - GET /api/recommendations/<user_id>                   │
│  - GET /api/similar-courses/<course_id>                 │
│  - POST /api/retrain                                    │
└───────────────┬─────────────────────────────────────────┘
                │
                ▼
┌─────────────────────────────────────────────────────────┐
│            MySQL Database                               │
│  - ratings, enrollments, courses, majors               │
└─────────────────────────────────────────────────────────┘
```

## Thành phần chính

### 1. Backend Model (Recommendation.js)
```javascript
// 7 hàm database core
- getRecommendationsByUser()     // Fetch từ DB
- getPopularCourses()             // Cold-start strategy
- getSimilarCourses(courseId)     // Content-based
- createRecommendation()          // Save to DB
- deleteUserRecommendations()     // Cleanup
- getUnEnrolledCourses(userId)    // Filter enrolled
- hasUserHistory(userId)          // Check history
```

### 2. Python Service (recommendation_service.py)
```python
# RecommendationService class
- train_model()                   # SVD training on ratings
- get_user_recommendations()      # SVD predictions
- get_similar_courses()           # Content-based matching
- fetch_ratings_data()            // Data aggregation
- save_model()                    # Model serialization
- load_model()                    # Model deserialization
```

### 3. Flask API (app.py)
```
GET  /health                      # Health check
GET  /api/recommendations/<user_id>
     ?n=10                        # SVD recommendations
GET  /api/similar-courses/<course_id>
     ?n=5                         # Content-based similar
POST /api/retrain                 # Trigger retraining
GET  /api/model-status            # Model status
```

### 4. Backend Controller (RecommendationController.js)
```
GET  /api/recommendations/popular
     ?limit=10                    # Popular courses (public)
GET  /api/recommendations/:userId
     ?limit=10                    # User personalized (with cold-start fallback)
GET  /api/similar-courses/:courseId
     ?limit=5                     # Similar courses
```

### 5. Frontend Components
```
- RecommendedCourses.tsx          # Personalized + popular display
- SimilarCourses.tsx              # Related courses display
```

## Setup & Chạy

### Bước 1: Cài đặt Python Environment

```bash
cd recommendation-system

# Tạo virtual environment
python -m venv venv

# Kích hoạt virtualenv
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Cài đặt dependencies
pip install -r requirements.txt
```

### Bước 2: Cấu hình Environment Variables

Tạo file `.env` trong `recommendation-system/`:
```env
# Database
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_DATABASE=online_learning

# Flask API
FLASK_ENV=development
FLASK_DEBUG=True
```

### Bước 3: Khởi tạo & Train Model

```bash
# Retrain model từ dữ liệu ratings
python retrain_model.py

# Output:
# ✅ Loaded 150 ratings
# ✅ Model training completed successfully
# 📦 Model saved to: ./model.pkl
```

### Bước 4: Chạy Flask Service

**Terminal 1 - Python Service:**
```bash
cd recommendation-system
python app.py

# Output:
# 🚀 Starting Recommendation Service API on port 8000...
# * Running on http://0.0.0.0:8000
```

**Terminal 2 - Backend Node.js:**
```bash
cd backend
npm start

# Output:
# ✅ Server running on http://localhost:3000
```

**Terminal 3 - Frontend React:**
```bash
cd frontend
npm start

# Output:
# Compiled successfully!
# You can now view... in the browser at http://localhost:3000
```

## API Endpoints

### 1. Personalized Recommendations (SVD)
```http
GET /api/recommendations/:userId?limit=10

Response:
{
  "user_id": 1,
  "recommendations": [
    {
      "course_id": 5,
      "title": "Advanced React",
      "predicted_rating": 4.8,
      "major_name": "Web Development",
      "difficulty": "nâng cao",
      "price": 299000,
      "rating_avg": 4.7,
      "students_count": 150
    },
    ...
  ],
  "total": 10,
  "type": "svd",
  "message": "Đề xuất được tính toán dựa trên lịch sử học tập..."
}
```

### 2. Popular Courses (Cold-start)
```http
GET /api/recommendations/popular?limit=10

Response:
{
  "user_id": null,
  "recommendations": [
    {
      "course_id": 2,
      "title": "Python Cơ Bản",
      "major_name": "Backend",
      "difficulty": "cơ bản",
      "image_url": "...",
      "rating_avg": 4.9,
      "students_count": 500,
      "price": 199000,
      "score": "28.970",
      "type": "phổ biến"
    },
    ...
  ],
  "total": 10,
  "type": "phổ biến",
  "message": "..."
}
```

### 3. Similar Courses (Content-based)
```http
GET /api/similar-courses/:courseId?limit=5

Response:
{
  "source_course_id": 1,
  "similar_courses": [
    {
      "course_id": 3,
      "title": "advanced React Patterns",
      "major_name": "Frontend",
      "difficulty": "nâng cao",
      "image_url": "...",
      "rating_avg": 4.8,
      "students_count": 200,
      "price": 299000,
      "score": "27.150",
      "type": "nội dung"
    },
    ...
  ],
  "total": 5,
  "type": "nội dung"
}
```

### 4. Retrain Model
```http
POST /api/retrain

Response:
{
  "success": true,
  "message": "Model training completed successfully"
}
```

### 5. Model Status
```http
GET /api/model-status

Response:
{
  "success": true,
  "model_loaded": true,
  "message": "SVD model is ready"
}
```

## Thuật toán

### SVD (Singular Value Decomposition)
- **Thư viện**: scikit-surprise
- **Tham số**:
  - `n_factors`: 50 (số lượng factors)
  - `n_epochs`: 20 (số vòng training)
  - `lr_all`: 0.005 (learning rate)
- **Dữ liệu OON**: (~1 MB model.pkl)

### Cold-Start Strategy
```
if user.history == 0:
  return getPopularCourses()
else:
  return getSVDPredictions()
```

### Popular Score Formula
```
score = rating_avg * 2 + LOG10(students_count + 1) * 10
```

### Similar Score Formula
```
score = rating_avg * 2 +
        (same_major ? 3 : 1) * 3 +
        (exact_difficulty ? 2 : similar_difficulty ? 1 : 0) * 2
```

## Monitoring & Troubleshooting

### Model Training Takes Too Long
```bash
# Reduce n_epochs in recommendation_service.py
# n_epochs=10  # instead of 20
# Then retrain:
python retrain_model.py
```

### Python Service Connection Error
```bash
# Kiểm tra Flask service đang chạy:
curl http://localhost:8000/health

# Đảm bảo firewall không block port 8000
# Windows: netstat -ano | findstr :8000
# macOS/Linux: lsof -i :8000
```

### No Recommendations Returned
```bash
# 1. Kiểm tra dữ liệu ratings trong database
mysql -u root -p online_learning
SELECT COUNT(*) FROM ratings;

# 2. Kiểm tra model file tồn tại
ls -la recommendation-system/model.pkl

# 3. Xem logs
tail -f recommendation-system/recommendation_service.log
```

### Database Connection Failed
```
Error: Connection refused at localhost:3306
Solution:
1. Khởi động MySQL: mysql.server start (macOS) hoặc 
                    net start MySQL80 (Windows)
2. Kiểm tra DB_HOST, DB_USER, DB_PASSWORD trong .env
```

## Performance Tips

1. **Caching**: Frontend cache recommendations trong localStorage
2. **Lazy Loading**: Load recommendations khi user scroll
3. **Batch Processing**: Retrain model vào off-peak hours (2:00 AM)
4. **Database Indexing**: Thêm index trên (user_id, course_id) trong ratings table

```sql
ALTER TABLE ratings ADD INDEX idx_user_course (user_id, course_id);
ALTER TABLE enrollments ADD INDEX idx_user (user_id);
```

## Cleanup & Maintenance

```bash
# Clear Python cache
find . -type d -name __pycache__ -exec rm -r {} +
find . -type f -name "*.pyc" -delete

# Clear model
rm recommendation-system/model.pkl

# Retrain từ đầu
python retrain_model.py

# Xem logs
tail -100 recommendation-system/recommendation_service.log
```

## File Structure

```
recommendation-system/
├── app.py                           # Flask API server
├── recommendation_service.py        # ML service class
├── retrain_model.py                # Retraining script
├── requirements.txt                # Python dependencies
├── .env                            # Environment variables
├── model.pkl                       # Trained SVD model
├── recommendation_service.log      # Service logs
└── venv/                          # Virtual environment
```

## Khả năng Mở Rộng

1. **Deep Learning**: Thay SVD bằng Neural Collaborative Filtering
2. **Real-time**: WebSocket cho real-time recommendations
3. **A/B Testing**: Experiment với các hybrid ratios
4. **Location-based**: Thêm location factor
5. **Trending**: Boost gần-đây-được-xem courses

## License
Internal Use Only
