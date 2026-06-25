const express = require('express');
const controller = require('../controllers/EnrollmentController');
const { authRequired, adminRequired } = require('../middleware/auth');

const router = express.Router();

router.get('/', authRequired, controller.myEnrollments);
router.post('/', authRequired, controller.enroll);
router.get('/all', authRequired, adminRequired, controller.getAll);

module.exports = router;
