const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });
const mysql = require('mysql2/promise');

let activePool;

const config = {
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'online_learning_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

// Khởi tạo pool ban đầu từ file .env
activePool = mysql.createPool(config);

// Kiểm tra kết nối và tự động fallback sang mật khẩu '123456' nếu cấu hình trống bị từ chối
const initPromise = activePool.getConnection()
  .then((connection) => {
    console.log('Connected to MySQL Database successfully');
    connection.release();
  })
  .catch(async (err) => {
    if (err.code === 'ER_ACCESS_DENIED_ERROR' && config.password !== '123456') {
      console.log('Access denied with configured password. Trying fallback password "123456"...');
      const fallbackConfig = { ...config, password: '123456' };
      const fallbackPool = mysql.createPool(fallbackConfig);
      try {
        const connection = await fallbackPool.getConnection();
        console.log('Connected to MySQL Database using fallback password "123456"');
        connection.release();
        
        // Chuyển đổi pool hoạt động sang fallback
        const oldPool = activePool;
        activePool = fallbackPool;
        
        // Đóng pool cũ để tránh rò rỉ kết nối
        oldPool.end().catch(() => {});
      } catch (fallbackErr) {
        console.error('MySQL Connection Error (including fallback):', fallbackErr.message);
      }
    } else {
      console.error('MySQL Connection Error:', err.message);
    }
  });

// Sử dụng Proxy để phân phối các lệnh truy vấn đến pool hiện tại đang hoạt động,
// đảm bảo kết nối đã được khởi tạo/fallback xong trước khi thực thi truy vấn.
module.exports = new Proxy({}, {
  get: (target, prop) => {
    if (typeof activePool[prop] === 'function') {
      if (prop !== 'end') {
        return async (...args) => {
          await initPromise;
          return activePool[prop].bind(activePool)(...args);
        };
      }
      return activePool[prop].bind(activePool);
    }
    return activePool[prop];
  }
});




