const express = require('express');
const { authRequired } = require('../middleware/auth');
const controller = require('../controllers/RecommendationController');

const router = express.Router();

// Public: Get popular courses (no auth required)
router.get('/popular', controller.popularPublic);

// Public: Get similar courses for a course (content-based) - MUST be before /:userId to avoid conflict
router.get('/similar/:courseId', controller.getSimilarCourses);

// Protected: Get personalized recommendations for user
router.get('/:userId', authRequired, controller.getRecommendations);

module.exports = router;
