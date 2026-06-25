const Enrollment = require('../models/Enrollment');

async function enroll(req, res) {
  try {
    const { course_id } = req.body;
    const user_id = req.user.user_id;
    const id = await Enrollment.enroll(user_id, course_id);
    return res.status(201).json({ enrollment_id: id, message: 'Đăng ký khóa học thành công' });
  } catch (err) {
    console.error('Enrollment error:', err);
    return res.status(500).json({ message: 'Lỗi đăng ký khóa học' });
  }
}

async function myEnrollments(req, res) {
  try {
    const rows = await Enrollment.getByUser(req.user.user_id);
    return res.json(rows);
  } catch (err) {
    console.error('Enrollment error:', err);
    return res.status(500).json({ message: 'Lỗi tải danh sách khóa học' });
  }
}

async function getAll(req, res) {
  try {
    const rows = await Enrollment.getAll();
    return res.json(rows);
  } catch (err) {
    console.error('Enrollment error:', err);
    return res.status(500).json({ message: 'Lỗi tải danh sách đăng ký' });
  }
}

module.exports = { enroll, myEnrollments, getAll };
