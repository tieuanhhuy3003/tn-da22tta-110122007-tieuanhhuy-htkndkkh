const pool = require('../config/database');

async function getAll() {
  const [rows] = await pool.query('SELECT * FROM majors ORDER BY name');
  return rows;
}

async function getById(major_id) {
  const [rows] = await pool.query('SELECT * FROM majors WHERE major_id = ?', [major_id]);
  return rows[0] || null;
}

async function getByName(name) {
  const [rows] = await pool.query('SELECT * FROM majors WHERE name = ?', [name]);
  return rows[0] || null;
}

async function createMajor(major) {
  const [result] = await pool.query(
    'INSERT INTO majors (name, description, icon, image_url) VALUES (?, ?, ?, ?)',
    [major.name, major.description, major.icon, major.image_url]
  );
  return result.insertId;
}

async function updateMajor(major_id, major) {
  await pool.query(
    'UPDATE majors SET name = ?, description = ?, icon = ?, image_url = ? WHERE major_id = ?',
    [major.name, major.description, major.icon, major.image_url, major_id]
  );
}

async function deleteMajor(major_id) {
  await pool.query('DELETE FROM majors WHERE major_id = ?', [major_id]);
}

async function getMajorWithCourses(major_id) {
  const [rows] = await pool.query(
    `SELECT m.*, COUNT(c.course_id) as course_count, AVG(c.rating_avg) as avg_rating
     FROM majors m
     LEFT JOIN courses c ON m.major_id = c.major_id
     WHERE m.major_id = ?
     GROUP BY m.major_id`,
    [major_id]
  );
  return rows[0] || null;
}

module.exports = { getAll, getById, getByName, createMajor, updateMajor, deleteMajor, getMajorWithCourses };
