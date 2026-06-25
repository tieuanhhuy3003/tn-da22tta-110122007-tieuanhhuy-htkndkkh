# 🧪 Recommendation System Test Checklist

## Prerequisites
- [ ] MySQL server running with data
- [ ] Python virtual environment activated
- [ ] All three services running (Python, Backend, Frontend)

---

## Phase 1: Service Startup Tests

### 1.1 Python Flask Service
```bash
# Terminal 1:
cd recommendation-system
python app.py

# Expected output:
# 🚀 Starting Recommendation Service API on port 8000...
# * Running on http://0.0.0.0:8000
```

Test:
```bash
# Terminal 2:
curl http://localhost:8000/health

# Expected: 
# {"status":"healthy","message":"Recommendation service is running",...}
```
- [ ] Service starts without errors
- [ ] Health check returns 200 OK
- [ ] Model loading status shown

### 1.2 Backend Node.js Service
```bash
# Terminal 2:
cd backend
npm start

# Expected output:
# ✅ Server running on http://localhost:3000
# 🔗 MySQL connected
```
- [ ] Server starts successfully
- [ ] Database connection established
- [ ] No CORS errors

### 1.3 Frontend React Service
```bash
# Terminal 3:
cd frontend
npm start

# Expected:
# Compiled successfully!
# Opens browser at http://localhost:3000
```
- [ ] React compiles successfully
- [ ] Browser opens automatically
- [ ] No build errors

---

## Phase 2: API Endpoint Tests

### 2.1 Popular Courses Endpoint
```bash
curl "http://localhost:3000/api/recommendations/popular?limit=5"

# Expected Response:
{
  "user_id": null,
  "recommendations": [
    {
      "course_id": 1,
      "title": "Python Cơ Bản",
      "major_name": "Backend",
      "rating_avg": 4.9,
      "students_count": 500,
      "score": "28.970",
      "type": "phổ biến"
    }
  ],
  "total": 5,
  "type": "phổ biến"
}
```
- [ ] Returns 200 OK
- [ ] Contains at least 1 course
- [ ] Courses sorted by score descending
- [ ] Response includes expected fields

### 2.2 User Recommendations Endpoint (Warm-start)
```bash
# User with history (e.g., user_id=1)
curl "http://localhost:3000/api/recommendations/1?limit=5" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Expected Response:
{
  "user_id": 1,
  "recommendations": [
    {
      "course_id": 3,
      "title": "Advanced React",
      "predicted_rating": 4.8,
      "major_name": "Frontend",
      ...
    }
  ],
  "total": 5,
  "type": "svd",
  "message": "Đề xuất được tính toán dựa trên lịch sử..."
}
```
- [ ] Returns 200 OK
- [ ] Calls Python service successfully
- [ ] Returns predicted_rating field
- [ ] Type is "svd"

### 2.3 User Recommendations Endpoint (Cold-start)
```bash
# User without history (e.g., user_id=999)
curl "http://localhost:3000/api/recommendations/999?limit=5" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Expected Response:
{
  "user_id": null,
  "recommendations": [{...popular courses...}],
  "total": 5,
  "type": "phổ biến",
  "message": "User 999 has no history - using cold start strategy"
}
```
- [ ] Falls back to popular courses
- [ ] Type is "phổ biến"
- [ ] Returns courses without predicted_rating

### 2.4 Similar Courses Endpoint
```bash
curl "http://localhost:3000/api/recommendations/similar/1?limit=3"

# Expected Response:
{
  "source_course_id": 1,
  "similar_courses": [
    {
      "course_id": 2,
      "title": "Advanced Python",
      "major_name": "Backend",
      "difficulty": "nâng cao",
      "score": "27.150",
      "type": "nội dung"
    }
  ],
  "total": 3,
  "type": "nội dung"
}
```
- [ ] Returns 200 OK
- [ ] Contains courses with same/similar major
- [ ] Sorted by score descending
- [ ] Type is "nội dung"

### 2.5 Model Retrain Endpoint
```bash
curl -X POST "http://localhost:8000/api/retrain"

# Expected Response:
{
  "success": true,
  "message": "Model training completed successfully"
}
```
- [ ] Returns 200 OK
- [ ] Model file updated
- [ ] No error messages

### 2.6 Model Status Endpoint
```bash
curl "http://localhost:8000/api/model-status"

# Expected Response:
{
  "success": true,
  "model_loaded": true,
  "message": "SVD model is ready"
}
```
- [ ] Model loaded correctly
- [ ] Returns ready status

---

## Phase 3: Frontend UI Tests

### 3.1 Homepage - Popular Courses Display
1. Open `http://localhost:3000`
2. Scroll to "Khóa học được đề xuất cho bạn"
3. Verify:
   - [ ] Section displays 5-10 courses
   - [ ] Shows star icon "⭐ Khóa học phổ biến nhất"
   - [ ] Course cards display: title, image, rating, price
   - [ ] No loading spinner after 3 seconds
   - [ ] All courses visible in responsive grid

### 3.2 Homepage - Logged-in User (with history)
1. Login with user having learning history
2. Scroll to "Khóa học được đề xuất cho bạn"
3. Verify:
   - [ ] Shows personalized courses
   - [ ] Shows lightbulb icon "💡 Được đề xuất dựa trên..."
   - [ ] Different courses than popular list
   - [ ] Display format matches CourseCard styling

### 3.3 Homepage - Logged-in User (without history)
1. Login with new user (no enrollments/ratings)
2. Scroll to "Khóa học được đề xuất cho bạn"
3. Verify:
   - [ ] Falls back to popular courses
   - [ ] Shows star icon (cold-start indicator)
   - [ ] Same as non-logged-in view

### 3.4 Course Detail Page - Similar Courses
1. Go to any course detail page
2. Scroll to "Khóa học liên quan"
3. Verify:
   - [ ] Shows 3-5 similar courses
   - [ ] Shows chain icon "🔗 Khóa học liên quan"
   - [ ] Courses are in same major or similar difficulty
   - [ ] Course cards clickable

### 3.5 Course Detail Page - Error Handling
1. Manually request invalid course ID: `/course/99999`
2. Similar courses section:
   - [ ] Shows error message or empty state gracefully
   - [ ] Doesn't crash page
   - [ ] Parent course detail still loads

### 3.6 Responsive Design
1. Test at different breakpoints:
   - [ ] Desktop (1200px) - 4 columns
   - [ ] Tablet (768px) - 2 columns  
   - [ ] Mobile (375px) - 1 column
   - [ ] No overflow or layout issues

---

## Phase 4: Data Flow Tests

### 4.1 Database → Python Service
```bash
# Check if ratings fetched correctly
tail -f recommendation-system/recommendation_service.log | grep "Loaded"

# Expected: "Loaded X ratings"
```
- [ ] Ratings data fetched successfully
- [ ] Number of ratings > 10 for good model

### 4.2 Python Service → Backend
```bash
# Check backend logs for Python calls
npm start | grep "Python service"

# Expected: "[RecommendationController] Calling Python service"
```
- [ ] Backend calls Python service
- [ ] Response received successfully
- [ ] No timeout errors

### 4.3 Backend → Frontend
```
# Use DevTools Network tab
F12 → Network → Filter by "recommendations"

# Verify:
```
- [ ] /api/recommendations/popular loads < 500ms
- [ ] /api/recommendations/:userId loads < 2000ms
- [ ] /api/recommendations/similar/:courseId loads < 500ms
- [ ] All responses include expected fields

### 4.4 Enrolled Courses Exclusion
```bash
# User should not see courses they already enrolled
1. Login user with enrollments
2. Check /api/recommendations/:userId
3. Compare against /enrollments/:userId
```
- [ ] No enrolled courses in recommendations
- [ ] Filter working correctly

---

## Phase 5: Error Handling Tests

### 5.1 Python Service Down
1. Stop Python service: `Ctrl+C` in Flask terminal
2. Request user recommendations in browser
3. Verify:
   - [ ] Backend logs show error
   - [ ] Frontend falls back to popular courses
   - [ ] User sees recommendations (popular)
   - [ ] No error shown to user
   - [ ] Browser console logs error

### 5.2 Database Connection Lost
1. Stop MySQL: `mysql.server stop`
2. Request recommendations
3. Verify:
   - [ ] 500 error returned
   - [ ] Clear error message in logs
   - [ ] Frontend shows: "Không thể tải khóa học được đề xuất"
   - [ ] Page doesn't crash

### 5.3 Invalid User ID
```bash
curl "http://localhost:3000/api/recommendations/invalid123"

# Expected:
# - 400 Bad Request OR
# - 404 Not Found OR
# - Empty recommendations array
```
- [ ] Graceful error handling
- [ ] Server doesn't crash
- [ ] Error logged properly

### 5.4 Missing Model File
1. Remove `model.pkl`: `rm recommendation-system/model.pkl`
2. Request recommendations
3. Verify:
   - [ ] Service returns error
   - [ ] Message: "Model not loaded yet"
   - [ ] Trigger retrain: `python retrain_model.py`

---

## Phase 6: Performance Tests

### 6.1 Response Times
```bash
# Popular courses (should be < 200ms)
time curl "http://localhost:3000/api/recommendations/popular"

# User recommendations with SVD (should be < 2s)
time curl "http://localhost:3000/api/recommendations/1"

# Similar courses (should be < 300ms)
time curl "http://localhost:3000/api/recommendations/similar/1"
```
- [ ] Popular < 200ms
- [ ] SVD < 2000ms
- [ ] Similar < 300ms

### 6.2 Memory Usage
```bash
# Monitor processes while requests running
watch -n 0.1 'ps aux | grep -E "python|node"'
```
- [ ] Python process memory stable
- [ ] No memory leaks after 100 requests
- [ ] Node process memory stable

### 6.3 Model Size
```bash
cd recommendation-system
ls -lh model.pkl

# Expected: < 50MB
```
- [ ] Model size reasonable
- [ ] Not growing on each retrain

---

## Phase 7: Integration Tests

### 7.1 Complete User Journey - New User
1. [ ] User visits homepage
2. [ ] Sees popular course recommendations
3. [ ] Clicks "Enroll" button
4. [ ] User enrolled successfully
5. [ ] Rating form appears
6. [ ] User rates course
7. [ ] Retrain model: `python retrain_model.py`
8. [ ] Next visit shows personalized recommendations
9. [ ] Previously enrolled course excluded from recommendations

### 7.2 Complete User Journey - Rating Update
1. [ ] User rates course with 5 stars
2. [ ] Wait 5 seconds
3. [ ] Recommendations update
4. [ ] SVD model predicts similar courses
5. [ ] Personalization visible in recommendations

### 7.3 Admin Perspective
1. [ ] Admin can trigger retrain
2. [ ] Admin can check model status via API
3. [ ] Logs show admin actions

---

## Checklist Summary

**Total Checkpoints**: ~80

**Must Pass** (Critical):
- [ ] All 3 services startup
- [ ] All 4 API endpoints return 200
- [ ] Frontend displays recommendations
- [ ] Cold-start fallback works
- [ ] Error handling works

**Should Pass** (High Priority):
- [ ] Response times acceptable
- [ ] Similar courses correct
- [ ] Personalization working
- [ ] No enrolled courses shown
- [ ] Responsive design works

**Nice to Have** (Low Priority):
- [ ] Performance benchmarks met
- [ ] Memory usage optimized
- [ ] Comprehensive logging

---

## Test Execution Log

Date: ___________

Tester: ___________

Results:
```
Total: ____ / 80 ✅
Critical: ____ / 5 ✅
High Priority: ____ / 10 ✅
Low Priority: ____ / Remaining
```

Issues Found:
1. _________________________________
2. _________________________________
3. _________________________________

Notes:
_________________________________
_________________________________
_________________________________
