const { Application, User, ApplicationForm } = require('../models');
const { adminRejectSchema } = require('../validators/applicationValidators');

async function listApplications(req, res) {
  const status = (req.query.status || 'pending').toLowerCase();
  if (!['pending', 'selected', 'rejected', 'draft'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status. Allowed: draft, pending, selected, rejected' });
  }

  const apps = await Application.findAll({
    where: { status },
    include: [
      { model: User, attributes: ['id', 'name', 'email', 'role', 'status'] },
      { model: ApplicationForm, attributes: ['id', 'title', 'isActive'] },
    ],
    order: [['updatedAt', 'DESC']],
  });

  return res.json(apps);
}

async function selectApplication(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid application id' });
  }

  const app = await Application.findByPk(id);
  if (!app) {
    return res.status(404).json({ error: 'Application not found' });
  }

  app.status = 'selected';
  app.reviewedAt = new Date();
  await app.save();
  return res.json(app);
}

async function rejectApplication(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid application id' });
  }

  const parsed = adminRejectSchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({ error: 'Validation failed', fields: parsed.error.flatten().fieldErrors });
  }

  const app = await Application.findByPk(id);
  if (!app) {
    return res.status(404).json({ error: 'Application not found' });
  }

  app.status = 'rejected';
  app.reviewedAt = new Date();
  app.rejectedReason = parsed.data.reason || null;
  await app.save();
  return res.json(app);
}

async function convertToFellow(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid application id' });
  }

  const app = await Application.findByPk(id);
  if (!app) {
    return res.status(404).json({ error: 'Application not found' });
  }

  if (app.status !== 'selected') {
    return res.status(409).json({ error: 'Application must be selected before converting to fellow' });
  }

  const user = await User.findByPk(app.userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  user.role = 'fellow';
  user.status = 'active';
  await user.save();

  return res.json({
    applicationId: app.id,
    userId: user.id,
    role: user.role,
    status: user.status,
  });
}

module.exports = {
  listApplications,
  selectApplication,
  rejectApplication,
  convertToFellow,
};
