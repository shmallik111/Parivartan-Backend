const { Application, User } = require('../models');

async function listApplications(req, res) {
  const status = (req.query.status || 'pending').toLowerCase();
  if (!['draft', 'pending', 'submitted', 'selected'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status. Allowed: draft, pending, submitted, selected' });
  }

  const apps = await Application.findAll({
    where: { status },
    include: [{ model: User, attributes: ['id', 'name', 'email', 'role'] }],
    order: [['updated_at', 'DESC']],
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
  await app.save();
  return res.json(app);
}

module.exports = {
  listApplications,
  selectApplication,
};
