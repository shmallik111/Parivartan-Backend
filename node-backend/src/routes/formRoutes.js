const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const { requireRole } = require('../middleware/requireRole');
const formController = require('../controllers/formController');
const questionController = require('../controllers/questionController');

const router = express.Router();

router.use(authMiddleware);

router.post('/create', requireRole('admin'), formController.createForm);
router.put('/:id/edit', requireRole('admin'), formController.updateForm);
router.delete('/:id', requireRole('admin'), formController.deleteForm);

router.post('/:formId/add-question', requireRole('admin'), questionController.addQuestionToForm);

module.exports = router;
