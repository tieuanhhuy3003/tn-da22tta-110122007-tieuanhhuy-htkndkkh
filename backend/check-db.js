const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mysql = require('mysql2/promise');

async function checkDatabaseConnection() {
  try {
    console.log('🔍 Kiểm tra kết nối cơ sở dữ liệu...\n');

    const config = {
      host: process.env.MYSQL_HOST || 'localhost',
      user: process.env.MYSQL_USER || 'root',
      password: process.env.MYSQL_PASSWORD || '',
      database: process.env.MYSQL_DATABASE || 'online_learning_db'
    };

    let connection;
    try {
      connection = await mysql.createConnection(config);
    } catch (err) {
      if (err.code === 'ER_ACCESS_DENIED_ERROR' && config.password !== '123456') {
        console.log('⚠️ Không kết nối được với mật khẩu trong .env, thử fallback sang "123456"...');
        connection = await mysql.createConnection({
          ...config,
          password: '123456'
        });
      } else {
        throw err;
      }
    }

    console.log('✅ Kết nối thành công!\n');

    // Kiểm tra các bảng
    const [tables] = await connection.query('SHOW TABLES');
    console.log('📊 Các bảng trong database:');
    tables.forEach((table, index) => {
      const tableName = Object.values(table)[0];
      console.log(`  ${index + 1}. ${tableName}`);
    });

    // Kiểm tra số lượng người dùng
    const [[userCount]] = await connection.query('SELECT COUNT(*) as total FROM users');
    console.log(`\n👥 Tổng người dùng: ${userCount.total}`);

    // Kiểm tra admin user
    const [adminUsers] = await connection.query('SELECT user_id, full_name, email, role FROM users WHERE role = "admin"');
    console.log('\n👨‍💻 Tài khoản Admin:');
    adminUsers.forEach(user => {
      console.log(`  - ID: ${user.user_id}`);
      console.log(`    Tên: ${user.full_name}`);
      console.log(`    Email: ${user.email}`);
    });

    // Kiểm tra các khóa học
    const [[courseCount]] = await connection.query('SELECT COUNT(*) as total FROM courses');
    console.log(`\n📖 Tổng khóa học: ${courseCount.total}`);

    // Kiểm tra các ngành học
    const [[majorCount]] = await connection.query('SELECT COUNT(*) as total FROM majors');
    console.log(`📚 Tổng ngành học: ${majorCount.total}`);

    // Kiểm tra đăng ký
    const [[enrollmentCount]] = await connection.query('SELECT COUNT(*) as total FROM enrollments');
    console.log(`📝 Tổng đăng ký: ${enrollmentCount.total}`);

    console.log('\n✨ Kết nối cơ sở dữ liệu hoạt động bình thường!');

    connection.end();
  } catch (error) {
    console.error('❌ Lỗi kết nối:', error.message);
    process.exit(1);
  }
}

checkDatabaseConnection();
