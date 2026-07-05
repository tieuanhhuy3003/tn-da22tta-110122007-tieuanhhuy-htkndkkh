const express = require('express');
const { register, login, getProfile, updateProfile, uploadAvatar } = require('../controllers/AuthController');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/profile', authRequired, getProfile);
router.put('/profile', authRequired, updateProfile);
router.post('/upload-avatar', authRequired, uploadAvatar);

module.exports = router;
