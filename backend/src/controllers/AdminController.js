const pool = require('../config/database');
const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const fs = require('fs');
const path = require('path');
const axios = require('axios');

const PYTHON_API_URL = process.env.PYTHON_API_URL || 'http://localhost:8000';

// ============ DASHBOARD ============
async function dashboard(req, res) {
  try {
    const [[usersCount]] = await pool.query('SELECT COUNT(*) AS total FROM users WHERE role = "student"');
    const [[coursesCount]] = await pool.query('SELECT COUNT(*) AS total FROM courses');
    const [[majorsCount]] = await pool.query('SELECT COUNT(*) AS total FROM majors');
    const [[enrollmentsCount]] = await pool.query('SELECT COUNT(*) AS total FROM enrollments');

    // Top popular courses
    const [topCourses] = await pool.query(`
      SELECT c.course_id, c.title, COUNT(e.enrollment_id) as enrollment_count
      FROM courses c
      LEFT JOIN enrollments e ON c.course_id = e.course_id
      GROUP BY c.course_id, c.title
      ORDER BY enrollment_count DESC
      LIMIT 5
    `);

    // Top popular majors
    const [topMajors] = await pool.query(`
      SELECT m.major_id, m.name, COUNT(e.enrollment_id) as enrollment_count
      FROM majors m
      LEFT JOIN courses c ON m.major_id = c.major_id
      LEFT JOIN enrollments e ON c.course_id = e.course_id
      GROUP BY m.major_id, m.name
      ORDER BY enrollment_count DESC
      LIMIT 5
    `);

    return res.json({
      totalStudents: usersCount.total,
      totalCourses: coursesCount.total,
      totalMajors: majorsCount.total,
      totalEnrollments: enrollmentsCount.total,
      topCourses,
      topMajors
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    return res.status(500).json({ message: 'Lỗi server' });
  }
}

// ============ MAJOR MANAGEMENT ============
async function getMajors(req, res) {
  try {
    const { search } = req.query;
    let query = 'SELECT * FROM majors';
    const params = [];

    if (search) {
      query += ' WHERE name LIKE ?';
      params.push(`%${search}%`);
    }

    query += ' ORDER BY major_id';
    const [majors] = await pool.query(query, params);
    return res.json(majors);
  } catch (err) {
    console.error('Get majors error:', err);
    return res.status(500).json({ message: 'Lỗi server' });
  }
}

async function createMajor(req, res) {
  try {
    const { name, description, icon, image_url } = req.body;
    if (!name) return res.status(400).json({ message: 'Vui lòng nhập tên ngành' });

    // Kiểm tra tên ngành học trùng lặp
    const [existing] = await pool.query('SELECT name FROM majors WHERE name = ?', [name.trim()]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Tên ngành học đã tồn tại' });
    }

    const [result] = await pool.query(
      'INSERT INTO majors (name, description, icon, image_url) VALUES (?, ?, ?, ?)',
      [name.trim(), description || null, icon || null, image_url || null]
    );

    return res.status(201).json({ major_id: result.insertId, name: name.trim() });
  } catch (err) {
    console.error('Create major error:', err);
    return res.status(500).json({ message: 'Lỗi server' });
  }
}

async function updateMajor(req, res) {
  try {
    const { name, description, icon, image_url } = req.body;
    if (!name) return res.status(400).json({ message: 'Vui lòng nhập tên ngành' });

    // Kiểm tra tên ngành học trùng lặp (ngoại trừ chính nó)
    const [existing] = await pool.query(
      'SELECT name FROM majors WHERE name = ? AND major_id != ?',
      [name.trim(), req.params.id]
    );
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Tên ngành học đã tồn tại' });
    }

    await pool.query(
      'UPDATE majors SET name = ?, description = ?, icon = ?, image_url = ? WHERE major_id = ?',
      [name.trim(), description || null, icon || null, image_url || null, req.params.id]
    );

    return res.json({ message: 'Cập nhật thành công' });
  } catch (err) {
    console.error('Update major error:', err);
    return res.status(500).json({ message: 'Lỗi server' });
  }
}

async function deleteMajor(req, res) {
  try {
    const [courses] = await pool.query('SELECT COUNT(*) as count FROM courses WHERE major_id = ?', [req.params.id]);
    if (courses[0].count > 0) {
      return res.status(400).json({ message: 'Không thể xóa ngành học có khóa học' });
    }

    await pool.query('DELETE FROM majors WHERE major_id = ?', [req.params.id]);
    return res.json({ message: 'Xóa thành công' });
  } catch (err) {
    console.error('Delete major error:', err);
    return res.status(500).json({ message: 'Lỗi server' });
  }
}

// ============ COURSE MANAGEMENT ============
async function getCourses(req, res) {
  try {
    const { search, major_id, difficulty } = req.query;
    let query = `
      SELECT c.*, m.name as major_name 
      FROM courses c 
      LEFT JOIN majors m ON c.major_id = m.major_id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      query += ' AND c.title LIKE ?';
      params.push(`%${search}%`);
    }
    if (major_id) {
      query += ' AND c.major_id = ?';
      params.push(major_id);
    }
    if (difficulty) {
      query += ' AND c.difficulty = ?';
      params.push(difficulty);
    }

    query += ' ORDER BY c.course_id DESC';
    const [courses] = await pool.query(query, params);
    return res.json(courses);
  } catch (err) {
    console.error('Get courses error:', err);
    return res.status(500).json({ message: 'Lỗi server' });
  }
}

async function createCourse(req, res) {
  try {
    const { title, major_id, description, difficulty, price, duration, image_url, is_visible } = req.body;
    
    if (!title || !major_id) {
      return res.status(400).json({ message: 'Vui lòng điền đủ thông tin bắt buộc' });
    }

    // Kiểm tra tên khóa học trùng lặp
    const [existing] = await pool.query('SELECT title FROM courses WHERE title = ?', [title.trim()]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Tên khóa học đã tồn tại' });
    }

    const [result] = await pool.query(
      `INSERT INTO courses (title, major_id, description, difficulty, price, duration, image_url, is_visible) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [title.trim(), major_id, description || null, difficulty || 'cơ bản', price || 0, duration || null, image_url || null, is_visible !== false ? 1 : 0]
    );

    return res.status(201).json({ course_id: result.insertId, title: title.trim() });
  } catch (err) {
    console.error('Create course error:', err);
    return res.status(500).json({ message: 'Lỗi server' });
  }
}

async function updateCourse(req, res) {
  try {
    const { title, major_id, description, difficulty, price, duration, image_url, is_visible } = req.body;
    
    if (!title || !major_id) {
      return res.status(400).json({ message: 'Vui lòng điền đủ thông tin bắt buộc' });
    }

    // Kiểm tra tên khóa học trùng lặp (ngoại trừ chính nó)
    const [existing] = await pool.query(
      'SELECT title FROM courses WHERE title = ? AND course_id != ?',
      [title.trim(), req.params.id]
    );
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Tên khóa học đã tồn tại' });
    }

    await pool.query(
      `UPDATE courses SET title = ?, major_id = ?, description = ?, difficulty = ?, price = ?, duration = ?, image_url = ?, is_visible = ? 
       WHERE course_id = ?`,
      [title.trim(), major_id, description || null, difficulty || 'cơ bản', price || 0, duration || null, image_url || null, is_visible !== false ? 1 : 0, req.params.id]
    );

    return res.json({ message: 'Cập nhật thành công' });
  } catch (err) {
    console.error('Update course error:', err);
    return res.status(500).json({ message: 'Lỗi server' });
  }
}

async function deleteCourse(req, res) {
  try {
    const [enrollments] = await pool.query('SELECT COUNT(*) as count FROM enrollments WHERE course_id = ?', [req.params.id]);
    if (enrollments[0].count > 0) {
      return res.status(400).json({ message: 'Không thể xóa khóa học có học viên đăng ký' });
    }

    await pool.query('DELETE FROM courses WHERE course_id = ?', [req.params.id]);
    return res.json({ message: 'Xóa thành công' });
  } catch (err) {
    console.error('Delete course error:', err);
    return res.status(500).json({ message: 'Lỗi server' });
  }
}

// ============ USER MANAGEMENT ============
async function getUsers(req, res) {
  try {
    const { search, role } = req.query;
    let query = 'SELECT user_id, full_name, email, phone_number, created_at, role, status FROM users WHERE 1=1';
    const params = [];

    if (search) {
      query += ' AND (full_name LIKE ? OR email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (role) {
      query += ' AND role = ?';
      params.push(role);
    }

    query += ' ORDER BY created_at DESC';
    const [users] = await pool.query(query, params);
    return res.json(users);
  } catch (err) {
    console.error('Get users error:', err);
    return res.status(500).json({ message: 'Lỗi server' });
  }
}

async function deleteUser(req, res) {
  try {
    await pool.query('DELETE FROM users WHERE user_id = ?', [req.params.id]);
    return res.json({ message: 'Xóa thành công' });
  } catch (err) {
    console.error('Delete user error:', err);
    return res.status(500).json({ message: 'Lỗi server' });
  }
}

async function lockUser(req, res) {
  try {
    await pool.query('UPDATE users SET status = ? WHERE user_id = ?', ['locked', req.params.id]);
    return res.json({ message: 'Khóa tài khoản thành công' });
  } catch (err) {
    console.error('Lock user error:', err);
    return res.status(500).json({ message: 'Lỗi server' });
  }
}

async function unlockUser(req, res) {
  try {
    await pool.query('UPDATE users SET status = ? WHERE user_id = ?', ['active', req.params.id]);
    return res.json({ message: 'Mở khóa tài khoản thành công' });
  } catch (err) {
    console.error('Unlock user error:', err);
    return res.status(500).json({ message: 'Lỗi server' });
  }
}

// ============ ENROLLMENT MANAGEMENT ============
async function getEnrollments(req, res) {
  try {
    const { search, course_id, status } = req.query;
    let query = `
      SELECT e.enrollment_id, e.user_id, e.course_id, e.status, e.enrolled_at, 
             u.full_name, u.email, c.title as course_title, m.name as major_name
      FROM enrollments e
      JOIN users u ON e.user_id = u.user_id
      JOIN courses c ON e.course_id = c.course_id
      JOIN majors m ON c.major_id = m.major_id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      query += ' AND (u.full_name LIKE ? OR u.email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (course_id) {
      query += ' AND e.course_id = ?';
      params.push(course_id);
    }
    if (status) {
      query += ' AND e.status = ?';
      params.push(status.replace(/_/g, ' '));
    }

    query += ' ORDER BY e.enrolled_at DESC';
    const [enrollments] = await pool.query(query, params);
    
    const mapped = enrollments.map(e => ({
      ...e,
      status: e.status ? e.status.replace(/ /g, '_') : e.status
    }));
    return res.json(mapped);
  } catch (err) {
    console.error('Get enrollments error:', err);
    return res.status(500).json({ message: 'Lỗi server' });
  }
}

async function updateEnrollmentStatus(req, res) {
  try {
    const { status } = req.body;
    if (!['chờ_xác_nhận', 'đã_đăng_ký', 'từ_chối'].includes(status)) {
      return res.status(400).json({ message: 'Trạng thái không hợp lệ' });
    }

    const dbStatus = status.replace(/_/g, ' ');
    await pool.query('UPDATE enrollments SET status = ? WHERE enrollment_id = ?', [dbStatus, req.params.id]);
    return res.json({ message: 'Cập nhật thành công' });
  } catch (err) {
    console.error('Update enrollment error:', err);
    return res.status(500).json({ message: 'Lỗi server' });
  }
}

async function uploadFile(req, res) {
  try {
    const { base64Data, fileName } = req.body;
    if (!base64Data || !fileName) {
      return res.status(400).json({ message: 'Thiếu dữ liệu tệp hoặc tên tệp' });
    }

    // Extract mime type and clean base64 data
    const matches = base64Data.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      return res.status(400).json({ message: 'Định dạng base64 không hợp lệ' });
    }

    const mimeType = matches[1];
    const rawData = matches[2];

    // Check if it's an image
    if (!mimeType.startsWith('image/')) {
      return res.status(400).json({ message: 'Tệp tải lên phải là hình ảnh' });
    }

    // Determine extension
    let ext = path.extname(fileName);
    if (!ext) {
      ext = '.' + mimeType.split('/')[1];
    }

    // Create unique file name
    const cleanName = path.basename(fileName, ext).replace(/[^a-zA-Z0-9]/g, '_');
    const newFileName = `${Date.now()}_${cleanName}${ext}`;
    const uploadDir = path.join(__dirname, '..', '..', 'uploads');

    // Ensure upload directory exists
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filePath = path.join(uploadDir, newFileName);
    const buffer = Buffer.from(rawData, 'base64');
    fs.writeFileSync(filePath, buffer);

    // Build absolute URL
    const host = req.get('host');
    const protocol = req.protocol;
    const fileUrl = `${protocol}://${host}/uploads/${newFileName}`;

    return res.json({ fileUrl });
  } catch (err) {
    console.error('Upload error:', err);
    return res.status(500).json({ message: 'Lỗi server khi tải tệp' });
  }
}

// ============ RATINGS MANAGEMENT ============
async function getRatings(req, res) {
  try {
    const { search, rating } = req.query;
    let query = `
      SELECT r.rating_id, r.rating, r.review, r.created_at, r.course_id,
             u.full_name, u.email, c.title as course_title
      FROM ratings r
      JOIN users u ON r.user_id = u.user_id
      JOIN courses c ON r.course_id = c.course_id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      query += ' AND (u.full_name LIKE ? OR u.email LIKE ? OR c.title LIKE ? OR r.review LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (rating) {
      query += ' AND r.rating = ?';
      params.push(rating);
    }

    query += ' ORDER BY r.created_at DESC';
    const [ratings] = await pool.query(query, params);
    return res.json(ratings);
  } catch (err) {
    console.error('Get ratings error:', err);
    return res.status(500).json({ message: 'Lỗi server' });
  }
}

async function deleteRating(req, res) {
  try {
    const ratingId = req.params.id;
    const [rows] = await pool.query('SELECT course_id FROM ratings WHERE rating_id = ?', [ratingId]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Không tìm thấy đánh giá' });
    }
    const courseId = rows[0].course_id;

    await pool.query('DELETE FROM ratings WHERE rating_id = ?', [ratingId]);

    // Recalculate stats for the course
    await pool.query(
      `UPDATE courses
       SET rating_avg = (
         SELECT COALESCE(ROUND(AVG(rating), 2), 0)
         FROM ratings
         WHERE course_id = ?
       )
       WHERE course_id = ?`,
      [courseId, courseId]
    );

    return res.json({ message: 'Xóa đánh giá thành công' });
  } catch (err) {
    console.error('Delete rating error:', err);
    return res.status(500).json({ message: 'Lỗi server' });
  }
}

// ============ RECOMMENDATION DATA MANAGEMENT ============
async function getRecommendations(req, res) {
  try {
    const { search, type } = req.query;
    let query = `
      SELECT r.recommendation_id, r.score, r.recommendation_type, r.created_at,
             u.full_name, u.email, c.title as course_title
      FROM recommendations r
      JOIN users u ON r.user_id = u.user_id
      JOIN courses c ON r.course_id = c.course_id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      query += ' AND (u.full_name LIKE ? OR u.email LIKE ? OR c.title LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (type) {
      query += ' AND r.recommendation_type = ?';
      params.push(type);
    }

    query += ' ORDER BY r.created_at DESC, r.score DESC';
    const [recommendations] = await pool.query(query, params);
    return res.json(recommendations);
  } catch (err) {
    console.error('Get recommendations error:', err);
    return res.status(500).json({ message: 'Lỗi server' });
  }
}

async function deleteRecommendation(req, res) {
  try {
    const id = req.params.id;
    await pool.query('DELETE FROM recommendations WHERE recommendation_id = ?', [id]);
    return res.json({ message: 'Xóa dữ liệu khuyến nghị thành công' });
  } catch (err) {
    console.error('Delete recommendation error:', err);
    return res.status(500).json({ message: 'Lỗi server' });
  }
}

async function getRecommendationStatus(req, res) {
  try {
    const response = await axios.get(`${PYTHON_API_URL}/api/model-status`, { timeout: 3000 });
    return res.json({
      online: true,
      model_loaded: response.data.model_loaded,
      algorithm: response.data.algorithm || 'SVD Collaborative Filtering',
      uptime: response.data.uptime || '0 giây',
      last_trained: response.data.last_trained || 'Chưa huấn luyện',
      n_users: response.data.n_users || 0,
      n_items: response.data.n_items || 0,
      rmse: response.data.rmse || 0.0,
      status: response.data.status || 'Chưa sẵn sàng',
      message: response.data.message || 'Hệ thống SVD hoạt động bình thường'
    });
  } catch (err) {
    console.log('[AdminController] Python recommendation server offline:', err.message);
    return res.json({
      online: false,
      model_loaded: false,
      algorithm: 'SVD Collaborative Filtering',
      uptime: 'Offline',
      last_trained: 'Chưa huấn luyện',
      n_users: 0,
      n_items: 0,
      rmse: 0.0,
      status: 'Ngoại tuyến',
      message: 'Không thể kết nối đến Python service'
    });
  }
}

async function retrainRecommendationModel(req, res) {
  try {
    const response = await axios.post(`${PYTHON_API_URL}/api/retrain`, {}, { timeout: 45000 });
    if (response.data.success) {
      // Batch generate recommendations for all users to update the recommendations database table
      try {
        const [users] = await pool.query('SELECT user_id FROM users');
        for (const u of users) {
          // Check history to decide if SVD or Popular
          const [[enrollCount]] = await pool.query(
            'SELECT COUNT(*) as count FROM enrollments WHERE user_id = ?',
            [u.user_id]
          );
          const [[ratingCount]] = await pool.query(
            'SELECT COUNT(*) as count FROM ratings WHERE user_id = ?',
            [u.user_id]
          );
          const hasHistory = enrollCount.count > 0 || ratingCount.count > 0;

          let courses = [];
          let type = 'phổ biến';

          if (hasHistory) {
            try {
              const pythonUrl = `${PYTHON_API_URL}/api/recommendations/${u.user_id}?n=5`;
              const recResponse = await axios.get(pythonUrl, { timeout: 5000 });
              if (recResponse.data.success) {
                courses = recResponse.data.courses || [];
                type = recResponse.data.type || 'cộng tác';
              }
            } catch (pyErr) {
              console.error(`[Retrain Batch] Python error for user ${u.user_id}:`, pyErr.message);
            }
          }

          if (courses.length === 0) {
            // Fallback: get popular courses
            const [popularCourses] = await pool.query(
              `SELECT c.course_id, 
                      COALESCE(c.rating_avg * 2 + LOG10(COALESCE(c.students_count, 0) + 1) * 10, 0) as score
               FROM courses c
               WHERE (c.status = 'active' OR c.status IS NULL)
                 AND c.course_id NOT IN (
                   SELECT course_id FROM enrollments WHERE user_id = ?
                 )
               ORDER BY score DESC
               LIMIT 5`,
              [u.user_id]
            );
            courses = popularCourses.map(pc => ({
              course_id: pc.course_id,
              score: pc.score
            }));
            type = 'phổ biến';
          }

          // Save to recommendations table
          await pool.query('DELETE FROM recommendations WHERE user_id = ?', [u.user_id]);
          for (const course of courses) {
            const score = course.predicted_rating || course.score || 0.0;
            await pool.query(
              `INSERT INTO recommendations (user_id, course_id, score, recommendation_type)
               VALUES (?, ?, ?, ?)
               ON DUPLICATE KEY UPDATE score = ?`,
              [u.user_id, course.course_id, score, type, score]
            );
          }
        }
      } catch (batchErr) {
        console.error('Error generating batch recommendations during retrain:', batchErr);
      }

      return res.json({ 
        success: true, 
        message: 'Huấn luyện lại mô hình và cập nhật danh sách đề xuất thành công!',
        metadata: response.data.metadata
      });
    }
    return res.status(500).json({ message: response.data.message || 'Huấn luyện thất bại' });
  } catch (err) {
    console.error('Retrain error:', err);
    return res.status(500).json({ message: 'Lỗi kết nối với dịch vụ Python (quá thời gian phản hồi hoặc máy chủ offline)' });
  }
}

async function getRecommendationStats(req, res) {
  try {
    const [[ratingsCount]] = await pool.query('SELECT COUNT(*) AS total FROM ratings');
    const [[enrollmentsCount]] = await pool.query('SELECT COUNT(*) AS total FROM enrollments');
    const [[favoritesCount]] = await pool.query('SELECT COUNT(*) AS total FROM favorites');
    const [[recommendationsCount]] = await pool.query('SELECT COUNT(*) AS total FROM recommendations');
    
    // Top 5 most recommended courses with average rating
    const [topRecommended] = await pool.query(`
      SELECT 
        c.course_id, 
        c.title, 
        COUNT(r.recommendation_id) as rec_count,
        COALESCE((SELECT AVG(rating) FROM ratings WHERE course_id = c.course_id AND rating IS NOT NULL), 0) as avg_rating
      FROM recommendations r
      JOIN courses c ON r.course_id = c.course_id
      GROUP BY c.course_id, c.title
      ORDER BY rec_count DESC
      LIMIT 5
    `);
    
    return res.json({
      totalRatings: ratingsCount.total,
      totalEnrollments: enrollmentsCount.total,
      totalFavorites: favoritesCount.total,
      totalRecommendations: recommendationsCount.total,
      topRecommended
    });
  } catch (err) {
    console.error('Get recommendation stats error:', err);
    return res.status(500).json({ message: 'Lỗi server khi lấy thống kê khuyến nghị' });
  }
}

async function getRecommendationInputData(req, res) {
  try {
    const { dataType, search } = req.query;
    if (!dataType) {
      return res.status(400).json({ message: 'Thiếu dữ liệu dataType để lấy' });
    }
    
    let query = '';
    const params = [];
    const searchClause = search ? ' AND (u.full_name LIKE ? OR u.email LIKE ? OR c.title LIKE ?)' : '';
    
    if (search) {
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (dataType === 'ratings') {
      query = `
        SELECT r.rating_id as id, u.full_name, u.email, c.title as course_title, r.rating, r.review, r.created_at
        FROM ratings r
        JOIN users u ON r.user_id = u.user_id
        JOIN courses c ON r.course_id = c.course_id
        WHERE 1=1 ${searchClause}
        ORDER BY r.created_at DESC
        LIMIT 100
      `;
    } else if (dataType === 'enrollments') {
      query = `
        SELECT e.enrollment_id as id, u.full_name, u.email, c.title as course_title, e.enrolled_at as created_at, e.progress_percent, e.status
        FROM enrollments e
        JOIN users u ON e.user_id = u.user_id
        JOIN courses c ON e.course_id = c.course_id
        WHERE 1=1 ${searchClause}
        ORDER BY e.enrolled_at DESC
        LIMIT 100
      `;
    } else if (dataType === 'favorites') {
      query = `
        SELECT f.favorite_id as id, u.full_name, u.email, c.title as course_title, f.created_at
        FROM favorites f
        JOIN users u ON f.user_id = u.user_id
        JOIN courses c ON f.course_id = c.course_id
        WHERE 1=1 ${searchClause}
        ORDER BY f.created_at DESC
        LIMIT 100
      `;
    } else {
      return res.status(400).json({ message: 'dataType không hợp lệ' });
    }

    const [data] = await pool.query(query, params);
    return res.json(data);
  } catch (err) {
    console.error('Get recommendation input data error:', err);
    return res.status(500).json({ message: 'Lỗi server khi lấy dữ liệu đầu vào' });
  }
}

async function getInstructors(req, res) {
  try {
    const [rows] = await pool.query('SELECT instructor_id AS id, name, title, specialty, email, phone, bio FROM instructors ORDER BY instructor_id DESC');
    return res.json(rows);
  } catch (err) {
    console.error('Get instructors error:', err);
    return res.status(500).json({ message: 'Lỗi server' });
  }
}

async function createInstructor(req, res) {
  try {
    const { name, title, specialty, email, phone, bio } = req.body;
    if (!name || !title) {
      return res.status(400).json({ message: 'Tên và Học hàm/Học vị là bắt buộc' });
    }
    const [result] = await pool.query(
      'INSERT INTO instructors (name, title, specialty, email, phone, bio) VALUES (?, ?, ?, ?, ?, ?)',
      [name, title, specialty || '', email || '', phone || '', bio || '']
    );
    return res.status(201).json({ id: result.insertId, message: 'Thêm giảng viên thành công' });
  } catch (err) {
    console.error('Create instructor error:', err);
    return res.status(500).json({ message: 'Lỗi server' });
  }
}

async function updateInstructor(req, res) {
  try {
    const { id } = req.params;
    const { name, title, specialty, email, phone, bio } = req.body;
    if (!name || !title) {
      return res.status(400).json({ message: 'Tên và Học hàm/Học vị là bắt buộc' });
    }
    await pool.query(
      'UPDATE instructors SET name = ?, title = ?, specialty = ?, email = ?, phone = ?, bio = ? WHERE instructor_id = ?',
      [name, title, specialty || '', email || '', phone || '', bio || '', id]
    );
    return res.json({ message: 'Cập nhật giảng viên thành công' });
  } catch (err) {
    console.error('Update instructor error:', err);
    return res.status(500).json({ message: 'Lỗi server' });
  }
}

async function deleteInstructor(req, res) {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM instructors WHERE instructor_id = ?', [id]);
    return res.json({ message: 'Xóa giảng viên thành công' });
  } catch (err) {
    console.error('Delete instructor error:', err);
    return res.status(500).json({ message: 'Lỗi server' });
  }
}

module.exports = {
  dashboard,
  getMajors,
  createMajor,
  updateMajor,
  deleteMajor,
  getCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  getUsers,
  deleteUser,
  lockUser,
  unlockUser,
  getEnrollments,
  updateEnrollmentStatus,
  uploadFile,
  getRatings,
  deleteRating,
  getRecommendations,
  deleteRecommendation,
  getRecommendationStatus,
  retrainRecommendationModel,
  getRecommendationStats,
  getRecommendationInputData,
  getInstructors,
  createInstructor,
  updateInstructor,
  deleteInstructor
};
