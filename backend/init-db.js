const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

// Load environment variables
require('dotenv').config({ path: path.join(__dirname, '.env') });

async function initDatabase() {
  const host = process.env.MYSQL_HOST || 'localhost';
  const user = process.env.MYSQL_USER || 'root';
  const password = process.env.MYSQL_PASSWORD || '';
  const dbName = process.env.MYSQL_DATABASE || 'online_learning_db';
  const forceReset = process.env.FORCE_RESET === 'true';
  
  console.log(`Connecting to MySQL at ${host} as ${user}...`);
  
  let connection;
  try {
    try {
      connection = await mysql.createConnection({
        host,
        user,
        password,
        multipleStatements: true // critical for running the entire schema at once
      });
    } catch (err) {
      if (err.code === 'ER_ACCESS_DENIED_ERROR' && password !== '123456') {
        console.log('Access denied with configured password. Trying fallback password "123456"...');
        connection = await mysql.createConnection({
          host,
          user,
          password: '123456',
          multipleStatements: true
        });
      } else {
        throw err;
      }
    }
    
    // Kiểm tra xem database đã tồn tại chưa
    const [databases] = await connection.query(`SHOW DATABASES LIKE ?`, [dbName]);
    const dbExists = databases.length > 0;

    if (dbExists && !forceReset) {
      try {
        // Kiểm tra xem bảng courses đã tồn tại và có dữ liệu chưa
        const [tables] = await connection.query(
          `SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'courses'`,
          [dbName]
        );
        
        if (tables.length > 0) {
          const [[countResult]] = await connection.query(`SELECT COUNT(*) as count FROM \`${dbName}\`.courses`);
          if (countResult.count > 0) {
            console.log(`\n=============================================================`);
            console.log(`⚠️  [CẢNH BÁO] Cơ sở dữ liệu '${dbName}' đã tồn tại và đang hoạt động.`);
            console.log(`   Tìm thấy ${countResult.count} khóa học trong hệ thống.`);
            console.log(`=============================================================`);
            console.log(`👉 Bỏ qua chạy schema.sql để KHÔNG làm mất dữ liệu đã thêm (ảnh, tài khoản, khóa học, đánh giá).`);
            console.log(`💡 Để đặt lại (reset) cơ sở dữ liệu về ban đầu, hãy chạy lệnh sau:`);
            console.log(`   PowerShell: $env:FORCE_RESET="true"; node init-db.js`);
            console.log(`   CMD: set FORCE_RESET=true && node init-db.js`);
            console.log(`=============================================================\n`);
            return;
          }
        }
      } catch (checkErr) {
        console.log('Database exists but structure is incomplete. Proceeding with initialization...');
      }
    }
    
    console.log('Connected to MySQL. Reading schema.sql...');
    const schemaPath = path.join(__dirname, '../database/schema.sql');
    const sql = fs.readFileSync(schemaPath, 'utf8');
    
    console.log('Executing schema.sql...');
    await connection.query(sql);
    console.log('Database initialized successfully with schema.sql!');
    
  } catch (error) {
    console.error('Error initializing database:', error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

initDatabase();

