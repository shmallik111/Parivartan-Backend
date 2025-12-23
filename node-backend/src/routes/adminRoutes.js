const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const { requireRole } = require('../middleware/requireRole');
const reviewController = require('../controllers/reviewController');

const router = express.Router();

router.use(authMiddleware);
router.use(requireRole('admin'));

router.get('/applications', reviewController.listApplications);
router.post('/select/:id', reviewController.selectApplication);
router.post('/reject/:id', reviewController.rejectApplication);
router.post('/convert-to-fellow/:id', reviewController.convertToFellow);

module.exports = router;
