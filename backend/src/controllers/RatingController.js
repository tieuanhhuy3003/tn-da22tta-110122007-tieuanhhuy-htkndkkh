const Rating = require('../models/Rating');

/**
 * POST /api/ratings
 * Thêm hoặc cập nhật rating của user cho một khóa học.
 */
async function add(req, res) {
  try {
    const user_id = req.user.user_id;
    const { course_id, rating, review } = req.body;

    if (!course_id || !rating) {
      return res.status(400).json({ message: 'course_id và rating là bắt buộc' });
    }

    const ratingVal = parseInt(rating);
    if (ratingVal < 1 || ratingVal > 5) {
      return res.status(400).json({ message: 'Rating phải từ 1 đến 5' });
    }

    await Rating.addRating({ user_id, course_id: parseInt(course_id), rating: ratingVal, review: review || '' });
    return res.status(201).json({ message: 'Đánh giá đã được lưu thành công' });
  } catch (err) {
    console.error('[RatingController] add error:', err);
    return res.status(500).json({ message: 'Lỗi server khi lưu đánh giá' });
  }
}

/**
 * GET /api/ratings/:courseId
 * Lấy tất cả đánh giá của một khóa học.
 */
async function getByCourse(req, res) {
  try {
    const course_id = parseInt(req.params.courseId);
    if (isNaN(course_id)) {
      return res.status(400).json({ message: 'courseId không hợp lệ' });
    }
    const ratings = await Rating.getByCourse(course_id);
    return res.json(ratings);
  } catch (err) {
    console.error('[RatingController] getByCourse error:', err);
    return res.status(500).json({ message: 'Lỗi server khi lấy đánh giá' });
  }
}

/**
 * GET /api/ratings/my/:courseId
 * Lấy đánh giá của user hiện tại cho một khóa học.
 * Dùng để hiển thị form đánh giá đã có sẵn.
 */
async function getMyRating(req, res) {
  try {
    const user_id = req.user.user_id;
    const course_id = parseInt(req.params.courseId);
    if (isNaN(course_id)) {
      return res.status(400).json({ message: 'courseId không hợp lệ' });
    }
    const existing = await Rating.getUserRating(user_id, course_id);
    return res.json(existing || null);
  } catch (err) {
    console.error('[RatingController] getMyRating error:', err);
    return res.status(500).json({ message: 'Lỗi server' });
  }
}

async function deleteMyRating(req, res) {
  try {
    const user_id = req.user.user_id;
    const course_id = parseInt(req.params.courseId);
    if (isNaN(course_id)) {
      return res.status(400).json({ message: 'courseId không hợp lệ' });
    }
    await Rating.deleteRating(user_id, course_id);
    return res.json({ message: 'Đã xóa đánh giá thành công' });
  } catch (err) {
    console.error('[RatingController] deleteMyRating error:', err);
    return res.status(500).json({ message: 'Lỗi server khi xóa đánh giá' });
  }
}

/**
 * GET /api/ratings/featured
 * Lấy danh sách đánh giá nổi bật (rating >= 4).
 */
async function getFeatured(req, res) {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit) : 6;
    const ratings = await Rating.getFeaturedRatings(limit);
    return res.json(ratings);
  } catch (err) {
    console.error('[RatingController] getFeatured error:', err);
    return res.status(500).json({ message: 'Lỗi server khi lấy đánh giá nổi bật' });
  }
}

module.exports = { add, getByCourse, getMyRating, deleteMyRating, getFeatured };
