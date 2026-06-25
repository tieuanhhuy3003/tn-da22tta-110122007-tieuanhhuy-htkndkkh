const Major = require('../models/Major');
const Course = require('../models/Course');

async function getAll(req, res) {
  try {
    const majors = await Major.getAll();
    return res.json(majors);
  } catch (err) {
    console.error('Error:', err);
    return res.status(500).json({ message: 'Lỗi máy chủ' });
  }
}

async function getById(req, res) {
  try {
    const major = await Major.getMajorWithCourses(req.params.id);
    if (!major) {
      return res.status(404).json({ message: 'Không tìm thấy ngành học' });
    }
    const courses = await Course.getByMajor(req.params.id);
    return res.json({ ...major, courses });
  } catch (err) {
    console.error('Error:', err);
    return res.status(500).json({ message: 'Lỗi máy chủ' });
  }
}

async function create(req, res) {
  try {
    const { name, description, icon, image_url } = req.body;
    if (!name) {
      return res.status(400).json({ message: 'Tên ngành học là bắt buộc' });
    }
    const id = await Major.createMajor({ name, description, icon, image_url });
    return res.status(201).json({ major_id: id });
  } catch (err) {
    console.error('Error:', err);
    return res.status(500).json({ message: 'Lỗi máy chủ' });
  }
}

async function update(req, res) {
  try {
    const { name, description, icon, image_url } = req.body;
    await Major.updateMajor(req.params.id, { name, description, icon, image_url });
    return res.json({ message: 'Đã cập nhật' });
  } catch (err) {
    console.error('Error:', err);
    return res.status(500).json({ message: 'Lỗi máy chủ' });
  }
}

async function remove(req, res) {
  try {
    await Major.deleteMajor(req.params.id);
    return res.json({ message: 'Đã xóa' });
  } catch (err) {
    console.error('Error:', err);
    return res.status(500).json({ message: 'Lỗi máy chủ' });
  }
}

module.exports = { getAll, getById, create, update, remove };
