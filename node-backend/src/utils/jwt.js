const jwt = require('jsonwebtoken');

function signToken({ userId, email, role }) {
  return jwt.sign(
    { sub: email, userId, role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
}

function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}

module.exports = {
  signToken,
  verifyToken,
};
