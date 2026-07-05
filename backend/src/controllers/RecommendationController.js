const axios = require('axios');
const pool = require('../config/database');

const PYTHON_API_URL = process.env.PYTHON_API_URL || 'http://localhost:8000';
const PYTHON_TIMEOUT = 10000; // 10 giây timeout

/**
 * 1. PERSONALIZED RECOMMENDATION (SVD Collaborative Filtering + Cold Start)
 *
 * Luồng:
 *   - Kiểm tra lịch sử user (enrollments + ratings)
 *   - Nếu chưa có lịch sử → popular courses (cold start)
 *   - Nếu có lịch sử → gọi Python SVD service
 *   - Nếu Python service lỗi → fallback về popular courses
 *
 * Route: GET /api/recommendations/:userId
 * Python service route: GET http://localhost:8000/api/recommendations/:userId
 */
async function getRecommendations(req, res) {
  try {
    const userId = parseInt(req.params.userId);
    const limit = parseInt(req.query.limit) || 10;

    if (isNaN(userId)) {
      return res.status(400).json({ message: 'userId không hợp lệ' });
    }

    console.log(`[Recommendation] Requesting for user=${userId}, limit=${limit}`);

    // Kiểm tra lịch sử user
    const [[enrollCount]] = await pool.query(
      'SELECT COUNT(*) as count FROM enrollments WHERE user_id = ?',
      [userId]
    );
    const [[ratingCount]] = await pool.query(
      'SELECT COUNT(*) as count FROM ratings WHERE user_id = ?',
      [userId]
    );

    const hasHistory = enrollCount.count > 0 || ratingCount.count > 0;

    if (!hasHistory) {
      console.log(`[Recommendation] User ${userId} has no history → cold start (popular)`);
      return getPopularCourses(req, res, limit, userId);
    }

    // Gọi Python SVD service
    const pythonUrl = `${PYTHON_API_URL}/api/recommendations/${userId}?n=${limit}`;
    console.log(`[Recommendation] Calling Python service: ${pythonUrl}`);

    try {
      const response = await axios.get(pythonUrl, { timeout: PYTHON_TIMEOUT });

      if (!response.data.success) {
        throw new Error(`Python service error: ${response.data.error || 'Unknown error'}`);
      }

      const courses = response.data.courses || [];
      const type = response.data.type || 'phổ biến';

      console.log(`[Recommendation] Python returned ${courses.length} courses (type: ${type})`);

      // Save/update recommendations in database for admin dashboard visibility
      try {
        await pool.query('DELETE FROM recommendations WHERE user_id = ?', [userId]);
        for (const course of courses) {
          const score = course.predicted_rating || course.score || 0.0;
          await pool.query(
            `INSERT INTO recommendations (user_id, course_id, score, recommendation_type)
             VALUES (?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE score = ?`,
            [userId, course.course_id, score, type, score]
          );
        }
      } catch (saveErr) {
        console.error(`[Recommendation] Error saving to db for user ${userId}:`, saveErr.message);
      }

      return res.json({
        user_id: userId,
        recommendations: courses,
        total: courses.length,
        type: type,
        message: (type === 'cộng tác' || type === 'svd')
          ? 'Gợi ý được tính toán dựa trên lịch sử học tập của bạn'
          : 'Khóa học phổ biến dành cho bạn'
      });

    } catch (pythonErr) {
      console.error(`[Recommendation] Python service unavailable: ${pythonErr.message}`);
      console.log(`[Recommendation] Falling back to popular courses for user ${userId}`);
      return getPopularCourses(req, res, limit, userId);
    }

  } catch (err) {
    console.error('[Recommendation] Unexpected error:', err);
    return res.status(500).json({
      message: 'Lỗi dịch vụ gợi ý khóa học',
      error: err.message
    });
  }
}

/**
 * 2. POPULAR RECOMMENDATION
 *
 * Score = rating_avg * 2 + LOG10(students_count + 1) * 10
 * Loại trừ các khóa học user đã đăng ký (nếu có userId)
 *
 * Route: GET /api/recommendations/popular
 */
async function getPopularCourses(req, res, limit = 10, userId = null) {
  try {
    // Nếu có userId → loại trừ khóa đã đăng ký
    let excludeClause = '';
    let queryParams = [parseInt(limit)];

    if (userId) {
      excludeClause = `
        AND c.course_id NOT IN (
          SELECT course_id FROM enrollments WHERE user_id = ?
        )
      `;
      queryParams = [userId, parseInt(limit)];
    }

    const [courses] = await pool.query(
      `SELECT 
        c.course_id, 
        c.title,
        c.major_id,
        m.name as major_name,
        c.difficulty, 
        c.image_url, 
        c.rating_avg,
        c.students_count,
        c.price,
        COALESCE(c.rating_avg * 2 + LOG10(COALESCE(c.students_count, 0) + 1) * 10, 0) as score
      FROM courses c
      LEFT JOIN majors m ON c.major_id = m.major_id
      WHERE (c.status = 'active' OR c.status IS NULL)
        ${excludeClause}
      ORDER BY score DESC
      LIMIT ?`,
      queryParams
    );

    // Save/update recommendations in database for admin dashboard visibility
    if (userId) {
      try {
        await pool.query('DELETE FROM recommendations WHERE user_id = ?', [userId]);
        for (const c of courses) {
          const score = parseFloat(c.score) || 0.0;
          await pool.query(
            `INSERT INTO recommendations (user_id, course_id, score, recommendation_type)
             VALUES (?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE score = ?`,
            [userId, c.course_id, score, 'phổ biến', score]
          );
        }
      } catch (saveErr) {
        console.error(`[Recommendation] Error saving popular courses to db for user ${userId}:`, saveErr.message);
      }
    }

    return res.json({
      user_id: userId,
      recommendations: courses.map(c => ({
        course_id: c.course_id,
        title: c.title,
        major_name: c.major_name,
        difficulty: c.difficulty,
        image_url: c.image_url,
        rating_avg: parseFloat(c.rating_avg) || 0,
        students_count: c.students_count || 0,
        price: parseFloat(c.price) || 0,
        score: parseFloat(c.score).toFixed(3),
        type: 'phổ biến'
      })),
      total: courses.length,
      type: 'phổ biến',
      message: 'Khóa học phổ biến nhất'
    });

  } catch (err) {
    console.error('[Recommendation] Popular courses error:', err);
    return res.status(500).json({ message: 'Không thể tải khóa học phổ biến' });
  }
}

/**
 * 3. CONTENT-BASED SIMILAR COURSES
 *
 * Tìm khóa học cùng major_id, độ khó gần nhau
 * Ưu tiên: cùng ngành > cùng độ khó > điểm trung bình
 *
 * Route: GET /api/recommendations/similar/:courseId
 */
async function getSimilarCourses(req, res) {
  try {
    const courseId = parseInt(req.params.courseId);
    const limit = parseInt(req.query.limit) || 5;

    if (isNaN(courseId)) {
      return res.status(400).json({ message: 'courseId không hợp lệ' });
    }

    // Lấy thông tin khóa học gốc
    const [sourceCourse] = await pool.query(
      `SELECT c.*, m.name as major_name FROM courses c
       LEFT JOIN majors m ON c.major_id = m.major_id
       WHERE c.course_id = ?`,
      [courseId]
    );

    if (sourceCourse.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy khóa học' });
    }

    const source = sourceCourse[0];
    const difficulties = ['cơ bản', 'trung cấp', 'nâng cao'];
    const difficultyIndex = difficulties.indexOf(source.difficulty);
    const similarDifficulties = [];

    if (difficultyIndex > 0) similarDifficulties.push(difficulties[difficultyIndex - 1]);
    similarDifficulties.push(source.difficulty);
    if (difficultyIndex < difficulties.length - 1) {
      similarDifficulties.push(difficulties[difficultyIndex + 1]);
    }

    // Tìm khóa học tương tự
    const [courses] = await pool.query(
      `SELECT 
        c.course_id,
        c.title,
        c.major_id,
        m.name as major_name,
        c.difficulty,
        c.image_url,
        c.rating_avg,
        c.students_count,
        c.price,
        (
          COALESCE(c.rating_avg, 0) * 2 + 
          (CASE WHEN c.major_id = ? THEN 3 ELSE 1 END) * 3 + 
          (CASE WHEN c.difficulty = ? THEN 2 WHEN c.difficulty IN (?) THEN 1 ELSE 0 END) * 2
        ) as score
      FROM courses c
      LEFT JOIN majors m ON c.major_id = m.major_id
      WHERE c.course_id != ?
        AND (c.status = 'active' OR c.status IS NULL)
        AND (c.major_id = ? OR c.difficulty IN (?))
      ORDER BY score DESC, c.rating_avg DESC
      LIMIT ?`,
      [
        source.major_id, source.difficulty, similarDifficulties,
        courseId,
        source.major_id, similarDifficulties,
        parseInt(limit)
      ]
    );

    return res.json({
      source_course_id: courseId,
      similar_courses: courses.map(c => ({
        course_id: c.course_id,
        title: c.title,
        major_name: c.major_name,
        difficulty: c.difficulty,
        image_url: c.image_url,
        rating_avg: parseFloat(c.rating_avg) || 0,
        students_count: c.students_count || 0,
        price: parseFloat(c.price) || 0,
        score: parseFloat(c.score).toFixed(3),
        type: 'nội dung'
      })),
      total: courses.length,
      type: 'nội dung'
    });

  } catch (err) {
    console.error('[Recommendation] Similar courses error:', err);
    return res.status(500).json({ message: 'Không thể tải khóa học tương tự' });
  }
}

/**
 * Public Popular Courses Endpoint (không cần auth)
 * Route: GET /api/recommendations/popular
 */
async function popularPublic(req, res) {
  return getPopularCourses(req, res, parseInt(req.query.limit) || 10, null);
}

module.exports = {
  getRecommendations,
  getPopularCourses,
  getSimilarCourses,
  popularPublic
};
