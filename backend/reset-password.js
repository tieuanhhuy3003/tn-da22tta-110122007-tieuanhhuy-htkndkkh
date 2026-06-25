const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function resetPassword() {
  const conn = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '123456',
    database: 'online_learning_db'
  });
  
  const password = 'admin123';
  const hash = await bcrypt.hash(password, 10);
  
  console.log('Password:', password);
  console.log('Hash:', hash);
  
  await conn.query('UPDATE users SET password_hash = ? WHERE email = ?', [hash, 'admin@example.com']);
  
  const [rows] = await conn.query('SELECT email, password_hash FROM users WHERE email = ?', ['admin@example.com']);
  console.log('Updated user:', rows[0]);
  
  conn.end();
}

resetPassword().catch(console.error);
