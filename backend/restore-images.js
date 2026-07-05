const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

// Load environment variables
require('dotenv').config({ path: path.join(__dirname, '.env') });

const courseKeywords = {
  'Python cơ bản': ['python_c__b_n'],
  'Python nâng cao': ['python_nang_cao', 'python_nâng_cao'],
  'Java cơ bản': ['java_core_avatar', 'java_core'],
  'Lập trình C#': ['lap_trinh_c', 'c_sharp'],
  'ReactJS': ['react_js', 'reactjs'],
  'NodeJS': ['nodejs', 'node_js'],
  'MySQL': ['mysql'],
  'Pandas cho người mới': ['python_pandas', 'pandas'],
  'UI/UX Design': ['uxui'],
  'Marketing căn bản': ['mktcb'],
  'Marketing số': ['digital_marketing', 'marketing_so'],
  'Quản trị dự án': ['qtdu'],
  'Kỹ năng bán hàng': ['knbh'],
  'Tiếng Anh giao tiếp': ['ti_ng_anh_gt', 'tieng_anh'],
  'TOEIC': ['toeic'],
  'IELTS': ['ielts'],
  'Flutter': ['flutter'],
  'Android Java': ['android_app', 'android'],
  'Swift iOS': ['ios_con_swift', 'swift_ios', 'swift', 'ios'],
  'Illustrator': ['illu', 'illustrator'],
  'Photoshop': ['photoshop']
};

const majorKeywords = {
  'Công nghệ thông tin': ['cntt', 'cong_nghe_thong_tin'],
  'Khoa học dữ liệu': ['khdl', 'khoa_hoc_du_lieu'],
  'Thiết kế đồ họa': ['do_hoa', 'thiet_ke_do_hoa', 'uxui'],
  'Kinh doanh': ['kinh_doanh'],
  'Ngoại ngữ': ['ngoai_ngu', 'tieng_anh'],
  'Phát triển ứng dụng di động': ['di_dong', 'moblie', 'phat_trien_ung_dung_di_dong']
};

async function restoreImages() {
  const host = process.env.MYSQL_HOST || 'localhost';
  const user = process.env.MYSQL_USER || 'root';
  const password = process.env.MYSQL_PASSWORD || '';
  const dbName = process.env.MYSQL_DATABASE || 'online_learning_db';

  console.log('🔄 Đang khởi tạo kết nối cơ sở dữ liệu...');
  let connection;
  try {
    try {
      connection = await mysql.createConnection({ host, user, password, database: dbName });
    } catch (err) {
      if (err.code === 'ER_ACCESS_DENIED_ERROR' && password !== '123456') {
        console.log('⚠️ Thử kết nối sử dụng mật khẩu fallback "123456"...');
        connection = await mysql.createConnection({ host, user, password: '123456', database: dbName });
      } else {
        throw err;
      }
    }

    console.log('✅ Kết nối cơ sở dữ liệu thành công!');

    const uploadDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)) {
      console.log('❌ Thư mục uploads không tồn tại.');
      return;
    }

    const files = fs.readdirSync(uploadDir);
    console.log(`📂 Tìm thấy ${files.length} tệp trong thư mục uploads.`);

    // Lấy thông tin host để dựng URL
    const dbHost = 'localhost:5000'; // Mặc định chạy port 5000

    // Khôi phục cho Courses
    console.log('\n--- KHÔI PHỤC ẢNH KHÓA HỌC ---');
    const [courses] = await connection.query('SELECT course_id, title FROM courses');
    for (const course of courses) {
      const keywords = courseKeywords[course.title] || [];
      if (keywords.length === 0) continue;

      // Tìm các file khớp và lấy file mới nhất (dựa trên timestamp ở đầu tên file)
      let matchedFile = null;
      let maxTimestamp = 0;

      for (const file of files) {
        const fileLower = file.toLowerCase();
        const hasKeyword = keywords.some(kw => fileLower.includes(kw));
        if (hasKeyword) {
          const timestampMatch = file.match(/^(\d+)_/);
          const timestamp = timestampMatch ? parseInt(timestampMatch[1]) : 0;
          if (timestamp > maxTimestamp) {
            maxTimestamp = timestamp;
            matchedFile = file;
          }
        }
      }

      if (matchedFile) {
        const imageUrl = `http://${dbHost}/uploads/${matchedFile}`;
        await connection.query('UPDATE courses SET image_url = ? WHERE course_id = ?', [imageUrl, course.course_id]);
        console.log(`✅ Khôi phục ảnh cho khóa học "${course.title}": ${matchedFile}`);
      } else {
        console.log(`ℹ️ Không tìm thấy ảnh phù hợp cho khóa học: "${course.title}"`);
      }
    }

    // Khôi phục cho Majors
    console.log('\n--- KHÔI PHỤC ẢNH NGÀNH HỌC ---');
    const [majors] = await connection.query('SELECT major_id, name FROM majors');
    for (const major of majors) {
      const keywords = majorKeywords[major.name] || [];
      if (keywords.length === 0) continue;

      let matchedFile = null;
      let maxTimestamp = 0;

      for (const file of files) {
        const fileLower = file.toLowerCase();
        const hasKeyword = keywords.some(kw => fileLower.includes(kw));
        if (hasKeyword) {
          const timestampMatch = file.match(/^(\d+)_/);
          const timestamp = timestampMatch ? parseInt(timestampMatch[1]) : 0;
          if (timestamp > maxTimestamp) {
            maxTimestamp = timestamp;
            matchedFile = file;
          }
        }
      }

      if (matchedFile) {
        const imageUrl = `http://${dbHost}/uploads/${matchedFile}`;
        await connection.query('UPDATE majors SET image_url = ? WHERE major_id = ?', [imageUrl, major.major_id]);
        console.log(`✅ Khôi phục ảnh cho ngành học "${major.name}": ${matchedFile}`);
      } else {
        console.log(`ℹ️ Không tìm thấy ảnh phù hợp cho ngành học: "${major.name}"`);
      }
    }

    console.log('\n✨ Đã hoàn thành khôi phục ảnh tự động!');

  } catch (error) {
    console.error('❌ Lỗi:', error.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

restoreImages();
