const { authMiddleware } = require('./auth');
const { requireRole } = require('./requireRole');

module.exports = {
  authMiddleware,
  requireRole,
};
