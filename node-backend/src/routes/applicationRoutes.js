const express = require('express');
const multer = require('multer');
const { authMiddleware } = require('../middleware/auth');
const {
  getMyApplication,
  saveStep,
  submit,
  uploadResume,
} = require('../controllers/applicationController');

const router = express.Router();

const upload = multer({ dest: process.env.UPLOAD_DIR || 'uploads' });

router.use(authMiddleware);

router.get('/me', getMyApplication);
router.put('/me/steps/:stepName', saveStep);
router.post('/me/submit', submit);
router.post('/me/files/resume', upload.single('file'), uploadResume);

module.exports = router;
