const pool = require('../config/database');

async function enroll(user_id, course_id) {
  const [result] = await pool.query(
    'INSERT INTO enrollments (user_id, course_id) VALUES (?, ?)',
    [user_id, course_id]
  );
  return result.insertId;
}

async function getByUser(user_id) {
  const [rows] = await pool.query(
    `SELECT e.*, c.course_id, c.title, c.difficulty, c.price, c.image_url, 
            m.major_id, m.name as major_name
     FROM enrollments e 
     JOIN courses c ON e.course_id = c.course_id 
     JOIN majors m ON c.major_id = m.major_id
     WHERE e.user_id = ?
     ORDER BY e.enrolled_at DESC`,
    [user_id]
  );
  return rows;
}

async function getAll() {
  const [rows] = await pool.query(
    `SELECT e.*, u.full_name, u.email, c.title, c.difficulty, m.name as major_name
     FROM enrollments e 
     JOIN users u ON e.user_id = u.user_id 
     JOIN courses c ON e.course_id = c.course_id
     JOIN majors m ON c.major_id = m.major_id
     ORDER BY e.enrolled_at DESC`
  );
  return rows;
}

module.exports = { enroll, getByUser, getAll };
