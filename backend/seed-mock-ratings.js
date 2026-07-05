const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const axios = require('axios');

const PYTHON_API_URL = process.env.PYTHON_API_URL || 'http://localhost:8000';

async function seedDenseData() {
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

    console.log('1. Querying or creating mock users...');
    const passwordHash = await bcrypt.hash('123456', 10);
    const mockUsers = [
      { name: 'Nguyễn Văn Anh', email: 'hocvien_anh@example.com' },
      { name: 'Lê Thị Bình', email: 'hocvien_binh@example.com' },
      { name: 'Trần Văn Cường', email: 'hocvien_cuong@example.com' },
      { name: 'Phạm Thị Dung', email: 'hocvien_dung@example.com' },
      { name: 'Hoàng Văn Em', email: 'hocvien_em@example.com' },
      { name: 'Ngô Thị Giang', email: 'hocvien_giang@example.com' },
      { name: 'Vũ Văn Hùng', email: 'hocvien_hung@example.com' },
      { name: 'Đỗ Thị Hương', email: 'hocvien_huong@example.com' },
      { name: 'Bùi Văn Khanh', email: 'hocvien_khanh@example.com' },
      { name: 'Dương Thị Lan', email: 'hocvien_lan@example.com' },
      { name: 'Lý Văn Minh', email: 'hocvien_minh@example.com' },
      { name: 'Phan Thị Ngọc', email: 'hocvien_ngoc@example.com' },
      { name: 'Nguyễn Văn Oanh', email: 'hocvien_oanh@example.com' },
      { name: 'Trần Thị Phương', email: 'hocvien_phuong@example.com' },
      { name: 'Vũ Văn Quân', email: 'hocvien_quan@example.com' }
    ];

    const insertedUserIds = [];
    for (const u of mockUsers) {
      const [existing] = await connection.query('SELECT user_id FROM users WHERE email = ?', [u.email]);
      if (existing.length > 0) {
        insertedUserIds.push(existing[0].user_id);
      } else {
        const [res] = await connection.query(
          `INSERT INTO users (full_name, email, password_hash, role, status) 
           VALUES (?, ?, ?, 'user', 'active')`,
          [u.name, u.email, passwordHash]
        );
        insertedUserIds.push(res.insertId);
      }
    }

    // List of courses by category
    const languages = [24, 25, 26, 27, 28, 34, 35, 36]; // Major 5
    const design = [16, 17, 18, 19];       // Major 3
    const it = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 29, 30, 31, 32, 33]; // Majors 1, 2, 6

    const reviewsHigh = [
      'Khóa học tuyệt vời, giáo viên giảng dạy rất có tâm!',
      'Rất thực tế, bài tập đầy đủ, đáng để đầu tư học tập.',
      'Kiến thức chuyên sâu, hỗ trợ giải đáp nhanh chóng.',
      'Bài giảng mạch lạc, dễ học, thực hành trực quan.',
      'Nội dung chuẩn quốc tế, tài liệu biên soạn kỹ càng.'
    ];

    const reviewsLow = [
      'Nội dung hơi sơ sài đối với mình.',
      'Bài tập hơi ít, cần bổ sung thêm dự án thực hành.',
      'Khóa học tạm ổn, tuy nhiên tốc độ nói hơi nhanh.',
      'Kiến thức ở mức cơ bản, chưa đi sâu lắm.'
    ];

    console.log('2. Generating dense ratings database...');

    // Function to write ratings with profile biases
    // High courses get 4-5 stars, Low courses get 2-3 stars
    const seedDenseUser = async (userId, preferredCourses, commonCourses, lowCourses) => {
      // 1. Rate 3 preferred courses (4-5 stars)
      const preferredSubset = preferredCourses.sort(() => 0.5 - Math.random()).slice(0, 3);
      for (const courseId of preferredSubset) {
        const rating = Math.random() > 0.3 ? 5 : 4;
        const review = reviewsHigh[Math.floor(Math.random() * reviewsHigh.length)];
        await writeRating(userId, courseId, rating, review);
      }

      // 2. Rate 1 common course (3-4 stars)
      const commonSubset = commonCourses.sort(() => 0.5 - Math.random()).slice(0, 1);
      for (const courseId of commonSubset) {
        const rating = Math.random() > 0.4 ? 4 : 3;
        const review = 'Chất lượng khóa học tạm ổn, đáp ứng cơ bản nhu cầu học.';
        await writeRating(userId, courseId, rating, review);
      }

      // 3. Rate 1 low preference course (2-3 stars)
      const lowSubset = lowCourses.sort(() => 0.5 - Math.random()).slice(0, 1);
      for (const courseId of lowSubset) {
        const rating = Math.random() > 0.5 ? 3 : 2;
        const review = reviewsLow[Math.floor(Math.random() * reviewsLow.length)];
        await writeRating(userId, courseId, rating, review);
      }
    };

    const writeRating = async (userId, courseId, rating, review) => {
      // Insert enrollment first
      await connection.query(
        `INSERT INTO enrollments (user_id, course_id, status) 
         VALUES (?, ?, 'đã đăng ký') 
         ON DUPLICATE KEY UPDATE status = 'đã đăng ký'`,
        [userId, courseId]
      );

      // Insert rating
      await connection.query(
        `INSERT INTO ratings (user_id, course_id, rating, review) 
         VALUES (?, ?, ?, ?) 
         ON DUPLICATE KEY UPDATE rating = VALUES(rating), review = VALUES(review)`,
        [userId, courseId, rating, review]
      );
    };

    console.log('Cleaning up old mock ratings and enrollments...');
    await connection.query('DELETE FROM ratings WHERE user_id IN (?)', [insertedUserIds]);
    await connection.query('DELETE FROM enrollments WHERE user_id IN (?)', [insertedUserIds]);

    // Split mock users into 3 groups
    const languageUsers = insertedUserIds.slice(0, 5);
    const itUsers = insertedUserIds.slice(5, 10);
    const designUsers = insertedUserIds.slice(10, 15);

    // Seed Language Users: Languages (High), Design (Medium), IT (Low)
    for (const userId of languageUsers) {
      await seedDenseUser(userId, languages, design, it);
    }
    console.log('✅ Seeded dense ratings for Language group.');

    // Seed IT Users: IT (High), Languages (Medium), Design (Low)
    for (const userId of itUsers) {
      // Choose 3 random IT courses to rate highly
      const preferredIT = it.sort(() => 0.5 - Math.random()).slice(0, 3);
      await seedDenseUser(userId, preferredIT, languages, design);
    }
    console.log('✅ Seeded dense ratings for IT group.');

    // Seed Design Users: Design (High), IT (Medium), Languages (Low)
    for (const userId of designUsers) {
      await seedDenseUser(userId, design, it, languages);
    }
    console.log('✅ Seeded dense ratings for Design group.');

    // 4. Also add some ratings for our real users to ensure they have dense profiles!
    // User 7 (Nguyễn An) and User 8 (Lê Thu Thảo) are Language learners!
    // Let's reset both to only enroll in and rate courses 24 & 25
    console.log('Resetting Nguyễn An (User 7) enrollments and ratings...');
    await connection.query('DELETE FROM enrollments WHERE user_id = 7 AND course_id NOT IN (24, 25)');
    await connection.query('DELETE FROM ratings WHERE user_id = 7 AND course_id NOT IN (24, 25)');
    await writeRating(7, 24, 5, 'Rất hữu ích cho giao tiếp hằng ngày.');
    await writeRating(7, 25, 5, 'Tài liệu sát với đề thi thực tế.');

    console.log('Resetting Lê Thu Thảo (User 8) enrollments and ratings...');
    await connection.query('DELETE FROM enrollments WHERE user_id = 8 AND course_id NOT IN (24, 25)');
    await connection.query('DELETE FROM ratings WHERE user_id = 8 AND course_id NOT IN (24, 25)');
    await writeRating(8, 24, 5, 'Học giao tiếp rất vui và thực tế.');
    await writeRating(8, 25, 5, 'Rất tốt cho luyện thi TOEIC.');
    console.log('✅ Updated real users (Nguyễn An & Lê Thu Thảo to have ratings on TOEIC & Tiếng Anh giao tiếp only).');

    console.log('3. Recalculating course stats...');
    await connection.query(`
      UPDATE courses c 
      SET 
        rating_avg = COALESCE((SELECT ROUND(AVG(rating), 2) FROM ratings WHERE course_id = c.course_id), 0.0),
        students_count = COALESCE((SELECT COUNT(*) FROM enrollments WHERE course_id = c.course_id AND status = 'đã đăng ký'), 0)
    `);
    console.log('✅ Recalculated courses stats successfully.');

    console.log('4. Triggering SVD Model Retrain...');
    const response = await axios.post(`${PYTHON_API_URL}/api/retrain`, {}, { timeout: 45000 });
    console.log('✅ Model retrain response:', response.data);

    console.log('🎉 Matrix sparsity reduced successfully!');
    connection.end();
  } catch (err) {
    console.error('❌ Sparsity reduction failed:', err);
  }
}

seedDenseData();
