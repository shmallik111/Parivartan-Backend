const { z } = require('zod');

const formCreateSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  isActive: z.boolean().optional(),
  metadata: z.unknown().optional(),
});

const formUpdateSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  isActive: z.boolean().optional(),
  metadata: z.unknown().optional(),
}).strict();

const questionCreateSchema = z.object({
  prompt: z.string().min(1),
  type: z.enum(['text', 'number', 'boolean', 'single_select', 'multi_select']).optional(),
  options: z.unknown().optional(),
  isKnockout: z.boolean().optional(),
  knockoutCriteria: z.unknown().optional(),
});

const questionUpdateSchema = z.object({
  prompt: z.string().min(1).optional(),
  type: z.enum(['text', 'number', 'boolean', 'single_select', 'multi_select']).optional(),
  options: z.unknown().optional(),
  isKnockout: z.boolean().optional(),
  knockoutCriteria: z.unknown().optional(),
}).strict();

const applicationSaveSchema = z.object({
  formId: z.number().int().positive(),
  responses: z.array(z.object({
    questionId: z.number().int().positive(),
    answer: z.unknown(),
  })).min(1),
});

const applicationSubmitSchema = z.object({
  formId: z.number().int().positive(),
});

const adminRejectSchema = z.object({
  reason: z.string().min(1).max(255).optional(),
}).strict();

module.exports = {
  formCreateSchema,
  formUpdateSchema,
  questionCreateSchema,
  questionUpdateSchema,
  applicationSaveSchema,
  applicationSubmitSchema,
  adminRejectSchema,
};
