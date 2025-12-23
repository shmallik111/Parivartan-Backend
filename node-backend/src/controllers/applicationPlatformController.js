const { Op } = require('sequelize');
const { z } = require('zod');

const { Application, ApplicationForm, Question, ApplicationResponse } = require('../models');
const { evaluateKnockout } = require('../middleware/knockOutEvaluator');
const { applicationSaveSchema, applicationSubmitSchema } = require('../validators/applicationValidators');

async function getOrCreateDraftApplication({ userId, formId }) {
  const [app] = await Application.findOrCreate({
    where: { userId, formId },
    defaults: { userId, formId, status: 'draft' },
  });
  return app;
}

function isEditable(status) {
  return status === 'draft';
}

async function saveDraft(req, res) {
  const parsed = applicationSaveSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Validation failed', fields: parsed.error.flatten().fieldErrors });
  }

  const { formId, responses } = parsed.data;

  const form = await ApplicationForm.findByPk(formId);
  if (!form || !form.isActive) {
    return res.status(404).json({ error: 'Form not found or inactive' });
  }

  const app = await getOrCreateDraftApplication({ userId: req.user.userId, formId });
  if (!isEditable(app.status)) {
    return res.status(409).json({ error: 'Application is not editable' });
  }

  const questionIds = responses.map((r) => r.questionId);
  const existingQuestions = await Question.findAll({
    where: { id: { [Op.in]: questionIds }, formId },
    attributes: ['id'],
  });

  if (existingQuestions.length !== questionIds.length) {
    return res.status(400).json({ error: 'One or more questions do not belong to the form' });
  }

  for (const r of responses) {
    const existing = await ApplicationResponse.findOne({
      where: { applicationId: app.id, questionId: r.questionId },
    });

    if (existing) {
      existing.answer = r.answer;
      await existing.save();
    } else {
      await ApplicationResponse.create({
        applicationId: app.id,
        questionId: r.questionId,
        answer: r.answer,
      });
    }
  }

  const saved = await Application.findByPk(app.id, {
    include: [
      { model: ApplicationForm, attributes: ['id', 'title', 'isActive'] },
      { model: ApplicationResponse },
    ],
  });

  return res.json(saved);
}

async function submit(req, res) {
  const parsed = applicationSubmitSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Validation failed', fields: parsed.error.flatten().fieldErrors });
  }

  const { formId } = parsed.data;

  const form = await ApplicationForm.findByPk(formId);
  if (!form || !form.isActive) {
    return res.status(404).json({ error: 'Form not found or inactive' });
  }

  const app = await getOrCreateDraftApplication({ userId: req.user.userId, formId });
  if (!isEditable(app.status)) {
    return res.status(409).json({ error: 'Application is not editable' });
  }

  const result = await evaluateKnockout({ formId, applicationId: app.id });

  if (!result.passed) {
    app.status = 'rejected';
    app.reviewedAt = new Date();
    app.rejectedReason = 'Knockout criteria failed';
    app.submittedAt = new Date();
    await app.save();

    return res.status(200).json({
      applicationId: app.id,
      status: app.status,
      knockoutFailedQuestionIds: result.failedQuestionIds,
    });
  }

  app.status = 'pending';
  app.submittedAt = new Date();
  await app.save();

  return res.json({ applicationId: app.id, status: app.status });
}

module.exports = {
  saveDraft,
  submit,
};
