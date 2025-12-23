const { ApplicationForm } = require('../models');
const { formCreateSchema, formUpdateSchema } = require('../validators/applicationValidators');

async function createForm(req, res) {
  const parsed = formCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Validation failed', fields: parsed.error.flatten().fieldErrors });
  }

  const created = await ApplicationForm.create(parsed.data);
  return res.status(201).json(created);
}

async function updateForm(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid form id' });
  }

  const parsed = formUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Validation failed', fields: parsed.error.flatten().fieldErrors });
  }

  const form = await ApplicationForm.findByPk(id);
  if (!form) {
    return res.status(404).json({ error: 'Form not found' });
  }

  await form.update(parsed.data);
  return res.json(form);
}

async function deleteForm(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid form id' });
  }

  const form = await ApplicationForm.findByPk(id);
  if (!form) {
    return res.status(404).json({ error: 'Form not found' });
  }

  await form.destroy();
  return res.status(204).send();
}

module.exports = {
  createForm,
  updateForm,
  deleteForm,
};
