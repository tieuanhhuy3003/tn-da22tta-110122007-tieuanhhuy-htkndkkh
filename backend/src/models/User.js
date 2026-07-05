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

async function findById(user_id) {
  const [rows] = await pool.query('SELECT * FROM users WHERE user_id = ?', [user_id]);
  return rows[0] || null;
}

async function updateProfile(user_id, { full_name, email, phone_number, avatar_url, password_hash }) {
  let query = 'UPDATE users SET full_name = ?, email = ?, phone_number = ?, avatar_url = ?';
  const params = [full_name, email, phone_number, avatar_url];
  if (password_hash) {
    query += ', password_hash = ?';
    params.push(password_hash);
  }
  query += ' WHERE user_id = ?';
  params.push(user_id);
  await pool.query(query, params);
}

module.exports = { findByEmail, createUser, getAllUsers, updateUserStatus, findById, updateProfile };
