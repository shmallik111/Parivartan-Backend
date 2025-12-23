const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const controller = require('../controllers/applicationPlatformController');

const router = express.Router();

router.use(authMiddleware);

router.post('/save', controller.saveDraft);
router.post('/submit', controller.submit);

module.exports = router;
