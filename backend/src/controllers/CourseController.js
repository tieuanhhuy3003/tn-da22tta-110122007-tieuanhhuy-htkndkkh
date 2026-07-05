const Course = require('../models/Course');
const Rating = require('../models/Rating');

async function getAll(req, res) {
  try {
    const { search, major_id, difficulty, sort, limit, price_type } = req.query;
    const courses = await Course.getAll({ search, major_id, difficulty, sort, limit, price_type });
    return res.json(courses);
  } catch (err) {
    console.error('Error:', err);
    return res.status(500).json({ message: 'Lỗi máy chủ' });
  }
}

async function getById(req, res) {
  try {
    const course = await Course.getById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Not found' });
    }
    const ratings = await Rating.getByCourse(req.params.id);
    return res.json({ ...course, ratings });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
}

async function create(req, res) {
  try {
    const id = await Course.createCourse(req.body);
    return res.status(201).json({ course_id: id });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
}

async function update(req, res) {
  try {
    await Course.updateCourse(req.params.id, req.body);
    return res.json({ message: 'Updated' });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
}

async function remove(req, res) {
  try {
    await Course.deleteCourse(req.params.id);
    return res.json({ message: 'Deleted' });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
}

module.exports = { getAll, getById, create, update, remove };
