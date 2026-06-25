/**
 * Recommendation Model
 * Xử lý tương tác với bảng recommendations
 */

const pool = require('../config/database');

/**
 * Lấy tất cả recommendations cho một user
 * @param {number} userId - ID người dùng
 */
async function getRecommendationsByUser(userId) {
  try {
    const [recommendations] = await pool.query(
      `SELECT r.*, c.title, c.image_url, c.rating_avg, m.name as major_name
       FROM recommendations r
       JOIN courses c ON r.course_id = c.course_id
       JOIN majors m ON c.major_id = m.major_id
       WHERE r.user_id = ?
       ORDER BY r.score DESC
       LIMIT 10`,
      [userId]
    );
    return recommendations;
  } catch (err) {
    console.error('Error in getRecommendationsByUser:', err);
    throw err;
  }
}

/**
 * Lấy popular courses (cho user mới)
 */
async function getPopularCourses() {
  try {
    const [courses] = await pool.query(
      `SELECT c.*, m.name as major_name, 
              COUNT(e.enrollment_id) as enrollment_count,
              AVG(r.rating) as avg_rating
       FROM courses c
       LEFT JOIN majors m ON c.major_id = m.major_id
       LEFT JOIN enrollments e ON c.course_id = e.course_id
       LEFT JOIN ratings r ON c.course_id = r.course_id
       WHERE c.is_visible = 1
       GROUP BY c.course_id
       ORDER BY enrollment_count DESC, c.rating_avg DESC
       LIMIT 10`
    );
    return courses;
  } catch (err) {
    console.error('Error in getPopularCourses:', err);
    throw err;
  }
}

/**
 * Tìm similar courses dựa trên nội dung
 * @param {number} courseId - ID khóa học
 */
async function getSimilarCourses(courseId) {
  try {
    const [sourceCourse] = await pool.query(
      'SELECT major_id, difficulty FROM courses WHERE course_id = ?',
      [courseId]
    );

    if (!sourceCourse[0]) {
      throw new Error('Course not found');
    }

    const source = sourceCourse[0];
    const [similarCourses] = await pool.query(
      `SELECT c.*, m.name as major_name
       FROM courses c
       JOIN majors m ON c.major_id = m.major_id
       WHERE c.major_id = ? 
         AND c.difficulty = ?
         AND c.course_id != ?
         AND c.is_visible = 1
       ORDER BY c.rating_avg DESC
       LIMIT 5`,
      [source.major_id, source.difficulty, courseId]
    );
    
    return similarCourses;
  } catch (err) {
    console.error('Error in getSimilarCourses:', err);
    throw err;
  }
}

/**
 * Lưu recommendation vào database
 * @param {number} userId - ID người dùng
 * @param {number} courseId - ID khóa học
 * @param {number} score - Điểm dự đoán
 * @param {string} type - Loại recommendation (phổ biến, cộng tác, nội dung)
 */
async function createRecommendation(userId, courseId, score, type = 'phổ biến') {
  try {
    const [result] = await pool.query(
      `INSERT INTO recommendations (user_id, course_id, score, recommendation_type)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE score = ?, updated_at = CURRENT_TIMESTAMP`,
      [userId, courseId, score, type, score]
    );
    return result;
  } catch (err) {
    console.error('Error in createRecommendation:', err);
    throw err;
  }
}

/**
 * Xóa recommendations cũ của user
 * @param {number} userId - ID người dùng
 */
async function deleteUserRecommendations(userId) {
  try {
    const [result] = await pool.query(
      'DELETE FROM recommendations WHERE user_id = ?',
      [userId]
    );
    return result;
  } catch (err) {
    console.error('Error in deleteUserRecommendations:', err);
    throw err;
  }
}

/**
 * Lấy courses chưa đăng ký của user
 * @param {number} userId - ID người dùng
 */
async function getUnEnrolledCourses(userId) {
  try {
    const [courses] = await pool.query(
      `SELECT c.course_id, c.title
       FROM courses c
       WHERE c.is_visible = 1
         AND c.course_id NOT IN (
           SELECT course_id FROM enrollments WHERE user_id = ?
         )`,
      [userId]
    );
    return courses;
  } catch (err) {
    console.error('Error in getUnEnrolledCourses:', err);
    throw err;
  }
}

/**
 * Kiểm tra user đã có lịch sử học tập chưa
 * @param {number} userId - ID người dùng
 */
async function hasUserHistory(userId) {
  try {
    const [[row]] = await pool.query(
      'SELECT COUNT(*) as count FROM enrollments WHERE user_id = ? AND status != "đã đăng ký"',
      [userId]
    );
    return row.count > 0;
  } catch (err) {
    console.error('Error in hasUserHistory:', err);
    throw err;
  }
}

module.exports = {
  getRecommendationsByUser,
  getPopularCourses,
  getSimilarCourses,
  createRecommendation,
  deleteUserRecommendations,
  getUnEnrolledCourses,
  hasUserHistory
};
