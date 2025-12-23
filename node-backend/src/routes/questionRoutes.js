const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const { requireRole } = require('../middleware/requireRole');
const questionController = require('../controllers/questionController');

const router = express.Router();

router.use(authMiddleware);
router.use(requireRole('admin'));

router.put('/:id/edit', questionController.updateQuestion);
router.delete('/:id', questionController.deleteQuestion);

module.exports = router;
