const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const app = express();

app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

require('./config/database');

const authRoutes = require('./routes/authRoutes');
const courseRoutes = require('./routes/courseRoutes');
const majorRoutes = require('./routes/majorRoutes');
const enrollmentRoutes = require('./routes/enrollmentRoutes');
const ratingRoutes = require('./routes/ratingRoutes');
const adminRoutes = require('./routes/adminRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');
const favoriteRoutes = require('./routes/favoriteRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/majors', majorRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api/ratings', ratingRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/favorites', favoriteRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

const port = process.env.PORT || 5000;
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
  console.log('\nAPI Documentation:');
  console.log('  - GET  /api/health - Kiểm tra hệ thống');
  console.log('  - GET  /api/majors - Lấy tất cả ngành học');
  console.log('  - GET  /api/majors/:id - Chi tiết ngành học');
  console.log('  - GET  /api/courses - Lấy tất cả khóa học');
  console.log('  - GET  /api/courses/:id - Chi tiết khóa học');
  console.log('  - POST /api/auth/register - Đăng ký');
  console.log('  - POST /api/auth/login - Đăng nhập');
  console.log('  - GET  /api/enrollments - Khóa học của tôi');
  console.log('  - POST /api/enrollments - Đăng ký khóa học');
  console.log('  - GET  /api/ratings - Đánh giá khóa học');
  console.log('  - GET  /api/recommendations - Khóa học được đề xuất');
  console.log('  - GET  /api/admin/dashboard - Bảng điều khiển quản trị');
});
