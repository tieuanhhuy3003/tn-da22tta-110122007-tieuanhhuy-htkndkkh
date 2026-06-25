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

module.exports = { addRating, getByCourse, getUserRating, updateCourseStats, deleteRating };
