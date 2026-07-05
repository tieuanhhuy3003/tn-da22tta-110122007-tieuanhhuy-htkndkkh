const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mysql = require('mysql2/promise');

async function showColumns() {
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

    const [columns] = await connection.query('DESCRIBE users');
    console.log('Columns of users table:');
    columns.forEach(c => {
      console.log(`  - ${c.Field}: ${c.Type}`);
    });

    connection.end();
  } catch (error) {
    console.error('Error:', error);
  }
}

showColumns();
