const bcrypt = require('bcrypt');
const { z } = require('zod');
const { User } = require('../models');

const createUserSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  role: z.enum(['applicant', 'admin', 'fellow', 'alumni', 'jury']),
  status: z.enum(['active', 'inactive']).optional(),
});

const updateUserSchema = z.object({
  name: z.string().min(1).optional(),
  role: z.enum(['applicant', 'admin', 'fellow', 'alumni', 'jury']).optional(),
  status: z.enum(['active', 'inactive']).optional(),
}).strict();

async function me(req, res) {
  const user = await User.findByPk(req.user.userId, { attributes: ['id', 'name', 'email', 'role', 'status', 'createdAt', 'updatedAt'] });
  if (!user) return res.status(404).json({ error: 'User not found' });
  return res.json(user);
}

async function listUsers(req, res) {
  const users = await User.findAll({
    attributes: ['id', 'name', 'email', 'role', 'status', 'createdAt', 'updatedAt'],
    order: [['createdAt', 'DESC']],
  });
  return res.json(users);
}

async function getUser(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid user id' });

  const user = await User.findByPk(id, { attributes: ['id', 'name', 'email', 'role', 'status', 'createdAt', 'updatedAt'] });
  if (!user) return res.status(404).json({ error: 'User not found' });
  return res.json(user);
}

async function createUser(req, res) {
  const parsed = createUserSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Validation failed', fields: parsed.error.flatten().fieldErrors });
  }

  const { name, email, password, role, status } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  const exists = await User.findOne({ where: { email: normalizedEmail } });
  if (exists) return res.status(400).json({ error: 'Email already in use' });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email: normalizedEmail,
    passwordHash,
    role,
    status: status || 'active',
  });

  return res.status(201).json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  });
}

async function updateUser(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid user id' });

  const parsed = updateUserSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Validation failed', fields: parsed.error.flatten().fieldErrors });
  }

  const user = await User.findByPk(id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  await user.update(parsed.data);

  return res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  });
}

async function deleteUser(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid user id' });

  const user = await User.findByPk(id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  await user.destroy();
  return res.status(204).send();
}

module.exports = {
  me,
  listUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
};
