const express = require('express');
const controller = require('../controllers/RatingController');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

// POST /api/ratings — Thêm/cập nhật đánh giá (cần đăng nhập)
router.post('/', authRequired, controller.add);

// GET /api/ratings/my/:courseId — Lấy đánh giá của user hiện tại (cần đăng nhập)
// Phải đặt TRƯỚC /:courseId để không bị conflict route
router.get('/my/:courseId', authRequired, controller.getMyRating);
router.delete('/my/:courseId', authRequired, controller.deleteMyRating);

// GET /api/ratings/featured — Lấy đánh giá nổi bật (public)
router.get('/featured', controller.getFeatured);

// GET /api/ratings/:courseId — Lấy tất cả đánh giá của một khóa học (public)
router.get('/:courseId', controller.getByCourse);

module.exports = router;
