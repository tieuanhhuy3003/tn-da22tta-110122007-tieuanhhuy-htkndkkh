const pool = require('../config/database');

async function findByEmail(email) {
  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  return rows[0] || null;
}

async function createUser({ full_name, email, password_hash, role = 'user' }) {
  const [result] = await pool.query(
    'INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)',
    [full_name, email, password_hash, role]
  );
  return result.insertId;
}

async function getAllUsers() {
  const [rows] = await pool.query('SELECT user_id, full_name, email, role, status, created_at FROM users');
  return rows;
}

async function updateUserStatus(user_id, status) {
  await pool.query('UPDATE users SET status = ? WHERE user_id = ?', [status, user_id]);
}

module.exports = { findByEmail, createUser, getAllUsers, updateUserStatus };
