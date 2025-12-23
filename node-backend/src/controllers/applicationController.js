const fs = require('fs');
const path = require('path');
const { Application, ApplicationStep, StoredFile } = require('../models');
const { stepSaveSchema } = require('../validators/applicationValidators');

async function getOrCreateDraft(userId) {
  const [app] = await Application.findOrCreate({
    where: { userId },
    defaults: { userId, status: 'draft' },
  });
  return app;
}

function isLocked(status) {
  return status !== 'draft';
}

async function getMyApplication(req, res) {
  const app = await getOrCreateDraft(req.user.userId);

  const full = await Application.findByPk(app.id, {
    include: [
      { model: ApplicationStep },
      { model: StoredFile },
    ],
    order: [[ApplicationStep, 'step_name', 'ASC']],
  });

  return res.json(full);
}

async function saveStep(req, res) {
  const { stepName } = req.params;
  if (!stepName || !stepName.trim()) {
    return res.status(400).json({ error: 'stepName is required' });
  }

  const parsed = stepSaveSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Validation failed', fields: parsed.error.flatten().fieldErrors });
  }

  const app = await getOrCreateDraft(req.user.userId);
  if (isLocked(app.status)) {
    return res.status(409).json({ error: 'Application is not editable' });
  }

  const existing = await ApplicationStep.findOne({
    where: { applicationId: app.id, stepName },
  });

  if (existing) {
    existing.data = parsed.data.data;
    await existing.save();
  } else {
    await ApplicationStep.create({
      applicationId: app.id,
      stepName,
      data: parsed.data.data,
    });
  }

  return getMyApplication(req, res);
}

async function submit(req, res) {
  const app = await getOrCreateDraft(req.user.userId);
  if (isLocked(app.status)) {
    return getMyApplication(req, res);
  }

  app.status = 'pending';
  await app.save();
  return getMyApplication(req, res);
}

async function uploadResume(req, res) {
  const app = await getOrCreateDraft(req.user.userId);
  if (isLocked(app.status)) {
    return res.status(409).json({ error: 'Application is not editable' });
  }

  if (!req.file) {
    return res.status(400).json({ error: 'file is required' });
  }

  const baseDir = path.resolve(process.env.UPLOAD_DIR || 'uploads');
  const appDir = path.join(baseDir, `application-${app.id}`);
  await fs.promises.mkdir(appDir, { recursive: true });

  const safeOriginal = (req.file.originalname || 'upload').replace(/[^a-zA-Z0-9._-]/g, '_');
  const storedName = `${Date.now()}_${safeOriginal}`;
  const targetPath = path.join(appDir, storedName);

  await fs.promises.rename(req.file.path, targetPath);

  await StoredFile.create({
    applicationId: app.id,
    filename: req.file.originalname || 'upload',
    filePath: targetPath,
  });

  return getMyApplication(req, res);
}

module.exports = {
  getOrCreateDraft,
  getMyApplication,
  saveStep,
  submit,
  uploadResume,
};
