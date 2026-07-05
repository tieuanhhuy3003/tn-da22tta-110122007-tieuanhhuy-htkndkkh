const pool = require('../config/database');

/**
 * Thêm hoặc cập nhật rating (UPSERT).
 * Sau khi lưu → tự cập nhật rating_avg cho khóa học.
 */
async function addRating({ user_id, course_id, rating, review }) {
  await pool.query(
    `INSERT INTO ratings (user_id, course_id, rating, review)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       rating  = VALUES(rating),
       review  = VALUES(review),
       updated_at = CURRENT_TIMESTAMP`,
    [user_id, course_id, rating, review]
  );
  // Sau khi upsert → recalculate rating_avg cho course
  await updateCourseStats(course_id);
}

/**
 * Lấy tất cả đánh giá của một khóa học (kèm tên user).
 */
async function getByCourse(course_id) {
  const [rows] = await pool.query(
    `SELECT r.rating_id, r.user_id, r.course_id, r.rating, r.review,
            r.created_at, u.full_name
     FROM ratings r
     JOIN users u ON r.user_id = u.user_id
     WHERE r.course_id = ?
     ORDER BY r.created_at DESC`,
    [course_id]
  );
  return rows;
}

/**
 * Lấy đánh giá của một user cho một khóa học cụ thể.
 * Dùng để kiểm tra xem user đã rate chưa.
 */
async function getUserRating(user_id, course_id) {
  const [rows] = await pool.query(
    `SELECT rating_id, rating, review, created_at
     FROM ratings
     WHERE user_id = ? AND course_id = ?`,
    [user_id, course_id]
  );
  return rows.length > 0 ? rows[0] : null;
}

/**
 * Recalculate và cập nhật rating_avg + students_count cho một khóa học.
 * Gọi sau mỗi lần INSERT/UPDATE rating.
 */
async function updateCourseStats(course_id) {
  await pool.query(
    `UPDATE courses
     SET
       rating_avg = (
         SELECT COALESCE(ROUND(AVG(rating), 2), 0)
         FROM ratings
         WHERE course_id = ?
       ),
       students_count = (
         SELECT COUNT(DISTINCT user_id)
         FROM enrollments
         WHERE course_id = ?
       )
     WHERE course_id = ?`,
    [course_id, course_id, course_id]
  );
}
async function deleteRating(user_id, course_id) {
  await pool.query(
    'DELETE FROM ratings WHERE user_id = ? AND course_id = ?',
    [user_id, course_id]
  );
  await updateCourseStats(course_id);
}

/**
 * Lấy danh sách khóa học nổi bật (rating_avg >= 4) và kèm tối đa 5 đánh giá chất lượng cao của từng khóa học.
 * Bỏ qua các khóa học không có đánh giá >= 4 sao.
 */
async function getFeaturedRatings(limit = 3) {
  // Lấy nhiều hơn limit để dự phòng việc lọc các khóa không có review >= 4
  const [courses] = await pool.query(
    `SELECT course_id, title, rating_avg, students_count, image_url
     FROM courses
     WHERE rating_avg >= 4 AND status = 'active' AND is_visible = 1
     ORDER BY rating_avg DESC, students_count DESC
     LIMIT ?`,
    [limit * 3]
  );

  if (courses.length === 0) return [];

  const result = [];
  for (const course of courses) {
    // Chỉ lấy các đánh giá nổi bật (từ 4 đến 5 sao) và xếp hạng cao/mới nhất lên đầu
    const [reviews] = await pool.query(
      `SELECT r.rating_id, r.rating, r.review, r.created_at,
              u.full_name, u.avatar_url
       FROM ratings r
       JOIN users u ON r.user_id = u.user_id
       WHERE r.course_id = ? AND r.rating >= 4
       ORDER BY r.rating DESC, r.created_at DESC
       LIMIT 5`,
      [course.course_id]
    );

    // Chỉ giữ lại khóa học nếu thực sự có ít nhất một đánh giá >= 4 sao
    if (reviews && reviews.length > 0) {
      result.push({
        ...course,
        reviews
      });
      if (result.length >= limit) {
        break;
      }
    }
  }

  return result;
}

module.exports = { addRating, getByCourse, getUserRating, updateCourseStats, deleteRating, getFeaturedRatings };
