const { ApplicationForm, Question } = require('../models');
const { questionCreateSchema, questionUpdateSchema } = require('../validators/applicationValidators');

async function addQuestionToForm(req, res) {
  const formId = Number(req.params.formId);
  if (!Number.isInteger(formId) || formId <= 0) {
    return res.status(400).json({ error: 'Invalid form id' });
  }

  const parsed = questionCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Validation failed', fields: parsed.error.flatten().fieldErrors });
  }

  const form = await ApplicationForm.findByPk(formId);
  if (!form) {
    return res.status(404).json({ error: 'Form not found' });
  }

  const created = await Question.create({
    formId,
    prompt: parsed.data.prompt,
    type: parsed.data.type || 'text',
    options: parsed.data.options ?? null,
    isKnockout: parsed.data.isKnockout ?? false,
    knockoutCriteria: parsed.data.knockoutCriteria ?? null,
  });

  return res.status(201).json(created);
}

async function updateQuestion(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid question id' });
  }

  const parsed = questionUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Validation failed', fields: parsed.error.flatten().fieldErrors });
  }

  const q = await Question.findByPk(id);
  if (!q) {
    return res.status(404).json({ error: 'Question not found' });
  }

  await q.update(parsed.data);
  return res.json(q);
}

async function deleteQuestion(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid question id' });
  }

  const q = await Question.findByPk(id);
  if (!q) {
    return res.status(404).json({ error: 'Question not found' });
  }

  await q.destroy();
  return res.status(204).send();
}

module.exports = {
  addQuestionToForm,
  updateQuestion,
  deleteQuestion,
};
