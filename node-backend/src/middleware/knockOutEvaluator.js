const { Op } = require('sequelize');
const { Question, ApplicationResponse } = require('../models');

function deepEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function evaluateCriterion(answer, criteria) {
  if (!criteria || typeof criteria !== 'object') {
    return true;
  }

  if (criteria.hasOwnProperty('equals')) {
    return deepEqual(answer, criteria.equals);
  }

  if (criteria.truthy === true) {
    return !!answer;
  }

  if (criteria.falsy === true) {
    return !answer;
  }

  if (Array.isArray(criteria.allowedValues)) {
    return criteria.allowedValues.some((v) => deepEqual(answer, v));
  }

  return true;
}

async function evaluateKnockout({ formId, applicationId }) {
  const knockoutQuestions = await Question.findAll({
    where: {
      formId,
      isKnockout: true,
    },
  });

  if (knockoutQuestions.length === 0) {
    return { passed: true, failedQuestionIds: [] };
  }

  const questionIds = knockoutQuestions.map((q) => q.id);
  const responses = await ApplicationResponse.findAll({
    where: {
      applicationId,
      questionId: { [Op.in]: questionIds },
    },
  });

  const responseMap = new Map(responses.map((r) => [r.questionId, r.answer]));

  const failed = [];
  for (const q of knockoutQuestions) {
    const answer = responseMap.get(q.id);
    const ok = evaluateCriterion(answer, q.knockoutCriteria);
    if (!ok) failed.push(q.id);
  }

  return { passed: failed.length === 0, failedQuestionIds: failed };
}

module.exports = {
  evaluateKnockout,
};
