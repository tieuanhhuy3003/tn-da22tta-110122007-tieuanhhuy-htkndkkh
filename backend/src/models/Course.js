const pool = require('../config/database');

async function getAll(filters = {}) {
  const { search, major_id, difficulty, sort, limit, price_type } = filters;
  const params = [];
  let sql = `SELECT c.*, m.name as major_name FROM courses c
             LEFT JOIN majors m ON c.major_id = m.major_id
             WHERE 1=1`;

  if (search) {
    sql += ' AND c.title LIKE ?';
    params.push(`%${search}%`);
  }

  if (major_id) {
    sql += ' AND c.major_id = ?';
    params.push(major_id);
  }

  if (difficulty) {
    sql += ' AND c.difficulty = ?';
    params.push(difficulty);
  }

  if (price_type === 'free') {
    sql += ' AND (c.price = 0 OR c.price IS NULL)';
  } else if (price_type === 'paid') {
    sql += ' AND c.price > 0';
  }

  if (sort === 'latest') {
    sql += ' ORDER BY c.created_at DESC, c.course_id DESC';
  } else if (sort === 'popular') {
    sql += ' ORDER BY c.students_count DESC, c.rating_avg DESC';
  } else {
    sql += ' ORDER BY c.rating_avg DESC, c.course_id DESC';
  }

  if (limit) {
    sql += ' LIMIT ?';
    params.push(Number(limit));
  }

  const [rows] = await pool.query(sql, params);
  return rows;
}

async function getById(course_id) {
  const [rows] = await pool.query(
    `SELECT c.*, m.name as major_name FROM courses c
     LEFT JOIN majors m ON c.major_id = m.major_id
     WHERE c.course_id = ?`,
    [course_id]
  );
  return rows[0] || null;
}

async function getByMajor(major_id) {
  const [rows] = await pool.query(
    `SELECT c.*, m.name as major_name FROM courses c
     LEFT JOIN majors m ON c.major_id = m.major_id
     WHERE c.major_id = ? ORDER BY c.rating_avg DESC`,
    [major_id]
  );
  return rows;
}

async function createCourse(course) {
  const [result] = await pool.query(
    'INSERT INTO courses (title, major_id, difficulty, description, image_url, price) VALUES (?, ?, ?, ?, ?, ?)',
    [course.title, course.major_id, course.difficulty, course.description, course.image_url, course.price || 0]
  );
  return result.insertId;
}

async function updateCourse(course_id, course) {
  await pool.query(
    'UPDATE courses SET title = ?, major_id = ?, difficulty = ?, description = ?, image_url = ?, price = ? WHERE course_id = ?',
    [course.title, course.major_id, course.difficulty, course.description, course.image_url, course.price || 0, course_id]
  );
}

async function deleteCourse(course_id) {
  await pool.query('DELETE FROM courses WHERE course_id = ?', [course_id]);
}

async function getPopularCourses(limit = 10) {
  const [rows] = await pool.query(
    `SELECT c.*, m.name as major_name FROM courses c
     LEFT JOIN majors m ON c.major_id = m.major_id
     WHERE c.status = 'active'
     ORDER BY c.students_count DESC, c.rating_avg DESC
     LIMIT ?`,
    [limit]
  );
  return rows;
}

module.exports = { getAll, getById, getByMajor, createCourse, updateCourse, deleteCourse, getPopularCourses };
