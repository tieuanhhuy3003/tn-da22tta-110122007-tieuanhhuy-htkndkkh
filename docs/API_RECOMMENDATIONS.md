# 📡 API Recommendations - Chi tiết đầy đủ

## Base URL
```
http://localhost:5000/api/recommendations
```

---

## 1️⃣ Popular Courses (Công khai)

### GET `/recommendations/popular`

Lấy danh sách khóa học phổ biến dựa trên rating và số lượng learners.

**Query Parameters:**
- `limit` (optional): Số khóa học trả về (default: 10, max: 50)

**Ví dụ:**
```bash
curl "http://localhost:5000/api/recommendations/popular?limit=5"
```

**Response:**
```json
{
  "user_id": null,
  "recommendations": [
    {
      "course_id": 3,
      "title": "Node.js API",
      "score": 26.845,
      "reason": "popular"
    },
    {
      "course_id": 10,
      "title": "GraphQL API",
      "score": 26.523,
      "reason": "popular"
    }
  ],
  "total": 2,
  "type": "popular"
}
```

**Trường hợp sử dụng:**
- Trang chủ (user chưa đăng nhập)
- Hiển thị "⭐ Khóa học phổ biến"

---

## 2️⃣ Similar Courses (Công khai)

### GET `/recommendations/similar/:courseId`

Lấy danh sách khóa học tương tự dựa trên category, difficulty level.

**Path Parameters:**
- `courseId` (required): ID của khóa học tham chiếu

**Query Parameters:**
- `limit` (optional): Số khóa học trả về (default: 5)

**Ví dụ:**
```bash
curl "http://localhost:5000/api/recommendations/similar/1?limit=3"
```

**Response:**
```json
{
  "source_course_id": 1,
  "similar_courses": [
    {
      "course_id": 5,
      "title": "TypeScript Essentials",
      "category": "Backend",
      "difficulty": "intermediate",
      "image_url": "...",
      "rating_avg": 4.8,
      "students_count": 140,
      "score": 7.924
    },
    {
      "course_id": 2,
      "title": "Advanced React",
      "category": "Frontend",
      "difficulty": "intermediate",
      "image_url": "...",
      "rating_avg": 4.7,
      "students_count": 120,
      "score": 7.654
    }
  ],
  "total": 2,
  "type": "similar"
}
```

**Scoring Logic:**
```
score = (rating_avg × 1) + (category_match × 3) + (difficulty_match × 1.5)
```

**Trường hợp sử dụng:**
- Chi tiết khóa học → "🔗 Khóa học liên quan"
- Content-based recommendation

---

## 3️⃣ Personalized Recommendations (Yêu cầu đăng nhập)

### GET `/recommendations/:userId`

Lấy danh sách khóa học được đề xuất cá nhân hóa cho user.
- Nếu user chưa có rating: trả về Popular Courses
- Nếu user có rating: dùng SVD Collaborative Filtering

**Path Parameters:**
- `userId` (required): ID của user

**Query Parameters:**
- `limit` (optional): Số khóa học trả về (default: 10)

**Headers:**
```
Authorization: Bearer {token}
```

**Ví dụ:** 
```bash
# Lấy token từ login
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# Lấy recommendations
curl "http://localhost:5000/api/recommendations/2?limit=5" \
  -H "Authorization: Bearer $TOKEN"
```

**Response (User có ratings):**
```json
{
  "user_id": 2,
  "recommendations": [
    {
      "course_id": 6,
      "title": "Docker Deployment",
      "score": 4.523,
      "reason": "collaborative"
    },
    {
      "course_id": 9,
      "title": "AWS Fundamentals",
      "score": 4.325,
      "reason": "collaborative"
    }
  ],
  "total": 2,
  "type": "collaborative"
}
```

**Response (User chưa có ratings):**
```json
{
  "user_id": 2,
  "recommendations": [
    {
      "course_id": 3,
      "title": "Node.js API",
      "score": 26.845,
      "reason": "popular"
    }
  ],
  "total": 1,
  "type": "popular"
}
```

**Trường hợp sử dụng:**
- Trang chủ (user đã đăng nhập) → "🎯 Khóa học được đề xuất cho bạn"
- My Learning page → "Bạn có thể thích"
- Course detail page → "Bạn có thể thích"

---

## 🔐 Authentication

### Lấy Token

```bash
# Đăng ký
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "Jane Doe",
    "email": "jane@example.com",
    "password": "password123"
  }'

# Hoặc đăng nhập (sample user có sẵn)
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'

# Response
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "user_id": 2,
    "full_name": "John Smith",
    "email": "john@example.com",
    "role": "user"
  }
}
```

---

## 📊 Lưu luận Thuật toán

### Popular Courses (Công thức)
```
score = (rating_avg × 2) + LOG₁₀(students_count + 1) × 10
```

**Ví dụ:**
- Course A: rating=4.8, students=150
  - score = (4.8 × 2) + LOG₁₀(151) × 10 = 9.6 + 21.79 = 31.39
- Course B: rating=4.2, students=80
  - score = (4.2 × 2) + LOG₁₀(81) × 10 = 8.4 + 19.08 = 27.48
  - → Course A ranking higher

### SVD Collaborative Filtering (Mô phỏng)
```
1. Xây dựng ma trận User-Item (ratings)
2. Áp dụng SVD (Singular Value Decomposition)
3. Giảm chiều dữ liệu thành 50 factors
4. Dự đoán rating cho các khóa học chưa học
5. Top 10 khóa học có predicted_rating cao nhất
```

### Content-Based Similar Courses
```
score = (category_match × 3) + (difficulty_match × 1.5) + rating_avg
```

**Category Match:**
- Same category: +3
- Different: +0

**Difficulty Match:**
- Exact level: +2
- Adjacent level (beginner ↔ intermediate): +1
- Other: +0

---

## 🧪 Test Scenarios

### Scenario 1: New User (No History)
```bash
# 1. Create new user
curl -X POST http://localhost:5000/api/auth/register \
  -d '{"full_name":"New User","email":"new@example.com","password":"pass"}'

TOKEN="..." # từ response

# 2. Get recommendations → Popular Courses
curl "http://localhost:5000/api/recommendations/3" \
  -H "Authorization: Bearer $TOKEN"

# Expected: type = "popular"
```

### Scenario 2: Existing User With History
```bash
# 1. Get token for john@example.com
TOKEN="..." 

# 2. Get personalized recommendations
curl "http://localhost:5000/api/recommendations/2?limit=5" \
  -H "Authorization: Bearer $TOKEN"

# Expected: type = "collaborative", scores > 4.0
```

### Scenario 3: Similar Courses
```bash
# Get courses similar to Python Basics (id=1)
curl "http://localhost:5000/api/recommendations/similar/1?limit=5"

# Expected: 
# - All Backend courses
# - Beginner to Intermediate level
```

---

## ⚠️ Error Handling

### 401 Unauthorized (Missing Token)
```json
{
  "message": "Missing token"
}
```

### 404 Not Found (Course Not Found)
```json
{
  "message": "Course not found"
}
```

### 500 Server Error
```json
{
  "message": "Recommendation service error"
}
```

---

## 🔄 Workflow Integration

### Frontend → Backend → Python

```
1. User action (view course, scroll page)
   ↓
2. Frontend calls GET /api/recommendations/:userId
   ↓
3. Backend checks:
   - Valid token?
   - User has ratings?
   ↓
4a. NO ratings → Return Popular Courses
   ↓
4b. YES ratings → Call Python service
   ↓
5. Python service:
   - Load trained SVD model
   - Predict ratings for all courses
   - Return top 10
   ↓
6. Backend returns recommendations
   ↓
7. Frontend renders RecommendedCourses component
```

---

## 💾 Database Operations

### Backend Queries

**Popular Courses:**
```sql
SELECT c.* FROM courses c
ORDER BY (c.rating_avg * 2 + LOG10(c.students_count + 1) * 10) DESC
LIMIT 10
```

**Check User History:**
```sql
SELECT COUNT(*) FROM enrollments WHERE user_id = ?
SELECT COUNT(*) FROM ratings WHERE user_id = ?
```

**Get User Enrollments (Skip):**
```sql
SELECT course_id FROM enrollments WHERE user_id = ?
```

### Python Service Queries

**Fetch All Ratings (Training):**
```sql
SELECT user_id, course_id, rating FROM ratings
```

**Get All Courses:**
```sql
SELECT course_id, title, rating_avg, students_count FROM courses
```

---

## 🚀 Performance Considerations

- Model training: ~2-5 seconds (20 epochs)
- Cache model in memory
- Python service should be started before backend usage
- Timeout: 5 seconds per request

---

## 📝 Response Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 400 | Bad request |
| 401 | Unauthorized |
| 404 | Not found |
| 500 | Server error |

---

**Full API Documentation ✅**
