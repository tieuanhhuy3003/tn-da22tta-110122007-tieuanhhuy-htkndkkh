const express = require('express');
const controller = require('../controllers/AdminController');
const { authRequired, adminRequired } = require('../middleware/auth');

const router = express.Router();

// Dashboard
router.get('/dashboard', authRequired, adminRequired, controller.dashboard);

// Major Management
router.get('/majors', authRequired, adminRequired, controller.getMajors);
router.post('/majors', authRequired, adminRequired, controller.createMajor);
router.put('/majors/:id', authRequired, adminRequired, controller.updateMajor);
router.delete('/majors/:id', authRequired, adminRequired, controller.deleteMajor);

// File Upload
router.post('/upload', authRequired, adminRequired, controller.uploadFile);

// Course Management
router.get('/courses', authRequired, adminRequired, controller.getCourses);
router.post('/courses', authRequired, adminRequired, controller.createCourse);
router.put('/courses/:id', authRequired, adminRequired, controller.updateCourse);
router.delete('/courses/:id', authRequired, adminRequired, controller.deleteCourse);

// User Management
router.get('/users', authRequired, adminRequired, controller.getUsers);
router.delete('/users/:id', authRequired, adminRequired, controller.deleteUser);
router.put('/users/:id/lock', authRequired, adminRequired, controller.lockUser);
router.put('/users/:id/unlock', authRequired, adminRequired, controller.unlockUser);

// Enrollment Management
router.get('/enrollments', authRequired, adminRequired, controller.getEnrollments);
router.put('/enrollments/:id/status', authRequired, adminRequired, controller.updateEnrollmentStatus);

// Ratings Management
router.get('/ratings', authRequired, adminRequired, controller.getRatings);
router.delete('/ratings/:id', authRequired, adminRequired, controller.deleteRating);

// Recommendation Management
router.get('/recommendations', authRequired, adminRequired, controller.getRecommendations);
router.delete('/recommendations/:id', authRequired, adminRequired, controller.deleteRecommendation);
router.get('/recommendations/status', authRequired, adminRequired, controller.getRecommendationStatus);
router.post('/recommendations/retrain', authRequired, adminRequired, controller.retrainRecommendationModel);
router.get('/recommendations/stats', authRequired, adminRequired, controller.getRecommendationStats);
router.get('/recommendations/input-data', authRequired, adminRequired, controller.getRecommendationInputData);

module.exports = router;
