const express = require('express');
const controller = require('../controllers/FavoriteController');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

router.get('/', authRequired, controller.getFavorites);
router.post('/', authRequired, controller.addFavorite);
router.delete('/:courseId', authRequired, controller.removeFavorite);

module.exports = router;
