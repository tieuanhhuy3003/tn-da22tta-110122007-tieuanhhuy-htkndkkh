const express = require('express');
const controller = require('../controllers/AdminController');
const { authRequired, adminRequired, staffOrAdminRequired } = require('../middleware/auth');

const router = express.Router();

// Dashboard
router.get('/dashboard', authRequired, staffOrAdminRequired, controller.dashboard);

// Major Management
router.get('/majors', authRequired, staffOrAdminRequired, controller.getMajors);
router.post('/majors', authRequired, staffOrAdminRequired, controller.createMajor);
router.put('/majors/:id', authRequired, staffOrAdminRequired, controller.updateMajor);
router.delete('/majors/:id', authRequired, staffOrAdminRequired, controller.deleteMajor);

// File Upload
router.post('/upload', authRequired, staffOrAdminRequired, controller.uploadFile);

// Course Management
router.get('/courses', authRequired, staffOrAdminRequired, controller.getCourses);
router.post('/courses', authRequired, staffOrAdminRequired, controller.createCourse);
router.put('/courses/:id', authRequired, staffOrAdminRequired, controller.updateCourse);
router.delete('/courses/:id', authRequired, staffOrAdminRequired, controller.deleteCourse);

// User Management
router.get('/users', authRequired, staffOrAdminRequired, controller.getUsers);
router.delete('/users/:id', authRequired, staffOrAdminRequired, controller.deleteUser);
router.put('/users/:id/lock', authRequired, staffOrAdminRequired, controller.lockUser);
router.put('/users/:id/unlock', authRequired, staffOrAdminRequired, controller.unlockUser);

// Enrollment Management
router.get('/enrollments', authRequired, staffOrAdminRequired, controller.getEnrollments);
router.put('/enrollments/:id/status', authRequired, staffOrAdminRequired, controller.updateEnrollmentStatus);

// Ratings Management
router.get('/ratings', authRequired, staffOrAdminRequired, controller.getRatings);
router.delete('/ratings/:id', authRequired, staffOrAdminRequired, controller.deleteRating);

// Instructor Info
router.get('/instructors', authRequired, staffOrAdminRequired, controller.getInstructors);
router.post('/instructors', authRequired, staffOrAdminRequired, controller.createInstructor);
router.put('/instructors/:id', authRequired, staffOrAdminRequired, controller.updateInstructor);
router.delete('/instructors/:id', authRequired, staffOrAdminRequired, controller.deleteInstructor);

// Recommendation Management
router.get('/recommendations', authRequired, adminRequired, controller.getRecommendations);
router.delete('/recommendations/:id', authRequired, adminRequired, controller.deleteRecommendation);
router.get('/recommendations/status', authRequired, adminRequired, controller.getRecommendationStatus);
router.post('/recommendations/retrain', authRequired, adminRequired, controller.retrainRecommendationModel);
router.get('/recommendations/stats', authRequired, adminRequired, controller.getRecommendationStats);
router.get('/recommendations/input-data', authRequired, adminRequired, controller.getRecommendationInputData);

module.exports = router;
