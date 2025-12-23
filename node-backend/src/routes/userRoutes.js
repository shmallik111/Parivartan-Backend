const express = require('express');
const { authMiddleware } = require('../middleware/auth');
const { requireRole } = require('../middleware/requireRole');
const userController = require('../controllers/userController');

const router = express.Router();

router.get('/me', authMiddleware, userController.me);

router.get('/', authMiddleware, requireRole('admin'), userController.listUsers);
router.get('/:id', authMiddleware, requireRole('admin'), userController.getUser);
router.post('/', authMiddleware, requireRole('admin'), userController.createUser);
router.put('/:id', authMiddleware, requireRole('admin'), userController.updateUser);
router.delete('/:id', authMiddleware, requireRole('admin'), userController.deleteUser);

module.exports = router;
