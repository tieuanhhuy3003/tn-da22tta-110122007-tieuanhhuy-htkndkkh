const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mysql = require('mysql2/promise');

async function checkCourseStats() {
  const config = {
    host: process.env.MYSQL_HOST || 'localhost',
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE || 'online_learning_db'
  };

  let connection;
  try {
    try {
      connection = await mysql.createConnection(config);
    } catch (err) {
      connection = await mysql.createConnection({
        ...config,
        password: '123456'
      });
    }

    const [courses] = await connection.query(
      'SELECT course_id, title, rating_avg, students_count FROM courses WHERE course_id IN (16, 27, 24, 28)'
    );
    console.log('--- Course Stats in DB ---');
    courses.forEach(c => {
      console.log(`ID ${c.course_id}: "${c.title}" | rating_avg: ${c.rating_avg} | students_count: ${c.students_count}`);
    });

    connection.end();
  } catch (error) {
    console.error('Error:', error);
  }
}

checkCourseStats();
