const express = require('express');
const controller = require('../controllers/CourseController');
const { authRequired, adminRequired } = require('../middleware/auth');

const router = express.Router();

router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', authRequired, adminRequired, controller.create);
router.put('/:id', authRequired, adminRequired, controller.update);
router.delete('/:id', authRequired, adminRequired, controller.remove);

module.exports = router;
