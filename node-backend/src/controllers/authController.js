const bcrypt = require('bcrypt');
const { User } = require('../models');
const { signToken } = require('../utils/jwt');
const { signupSchema, loginSchema } = require('../validators/authValidators');

async function signup(req, res) {
  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Validation failed', fields: parsed.error.flatten().fieldErrors });
  }

  const { name, email, password } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  const exists = await User.findOne({ where: { email: normalizedEmail } });
  if (exists) {
    return res.status(400).json({ error: 'Email already in use' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email: normalizedEmail, passwordHash, role: 'applicant' });

  const token = signToken({ userId: user.id, email: user.email, role: user.role });
  return res.json({
    token,
    tokenType: 'Bearer',
    userId: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
  });
}

async function login(req, res) {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Validation failed', fields: parsed.error.flatten().fieldErrors });
  }

  const { email, password } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  const user = await User.findOne({ where: { email: normalizedEmail } });
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = signToken({ userId: user.id, email: user.email, role: user.role });
  return res.json({
    token,
    tokenType: 'Bearer',
    userId: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
  });
}

module.exports = {
  signup,
  login,
};
