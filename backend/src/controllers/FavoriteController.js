const pool = require('../config/database');

async function getFavorites(req, res) {
  try {
    const userId = req.user.user_id;
    const [favorites] = await pool.query(
      `SELECT c.course_id, c.title, c.major_id, m.name as major_name, 
              c.difficulty, c.image_url, c.rating_avg, c.students_count, c.price, f.created_at
       FROM favorites f
       JOIN courses c ON f.course_id = c.course_id
       LEFT JOIN majors m ON c.major_id = m.major_id
       WHERE f.user_id = ?
       ORDER BY f.created_at DESC`,
      [userId]
    );
    return res.json(favorites);
  } catch (err) {
    console.error('Get favorites error:', err);
    return res.status(500).json({ message: 'Lỗi server khi lấy danh sách yêu thích' });
  }
}

async function addFavorite(req, res) {
  try {
    const userId = req.user.user_id;
    const { courseId } = req.body;
    if (!courseId) {
      return res.status(400).json({ message: 'Thiếu mã khóa học (courseId)' });
    }

    await pool.query(
      'INSERT IGNORE INTO favorites (user_id, course_id) VALUES (?, ?)',
      [userId, parseInt(courseId)]
    );
    return res.status(201).json({ message: 'Đã lưu vào danh sách yêu thích' });
  } catch (err) {
    console.error('Add favorite error:', err);
    return res.status(500).json({ message: 'Lỗi server khi thêm vào yêu thích' });
  }
}

async function removeFavorite(req, res) {
  try {
    const userId = req.user.user_id;
    const courseId = parseInt(req.params.courseId);

    if (isNaN(courseId)) {
      return res.status(400).json({ message: 'Mã khóa học không hợp lệ' });
    }

    await pool.query(
      'DELETE FROM favorites WHERE user_id = ? AND course_id = ?',
      [userId, courseId]
    );
    return res.json({ message: 'Đã xóa khỏi danh sách yêu thích' });
  } catch (err) {
    console.error('Remove favorite error:', err);
    return res.status(500).json({ message: 'Lỗi server khi xóa yêu thích' });
  }
}

module.exports = {
  getFavorites,
  addFavorite,
  removeFavorite
};
