const { buildSequelize } = require('../config/db');

const defineUser = require('./User');
const defineApplication = require('./Application');
const defineApplicationForm = require('./ApplicationForm');
const defineQuestion = require('./Question');
const defineApplicationResponse = require('./ApplicationResponse');
const defineApplicationStep = require('./ApplicationStep');
const defineStoredFile = require('./StoredFile');

const sequelize = buildSequelize();

const User = defineUser(sequelize);
const ApplicationForm = defineApplicationForm(sequelize);
const Question = defineQuestion(sequelize);
const Application = defineApplication(sequelize);
const ApplicationResponse = defineApplicationResponse(sequelize);
const ApplicationStep = defineApplicationStep(sequelize);
const StoredFile = defineStoredFile(sequelize);

User.hasMany(Application, { foreignKey: 'userId' });
Application.belongsTo(User, { foreignKey: 'userId' });

ApplicationForm.hasMany(Question, { foreignKey: 'formId' });
Question.belongsTo(ApplicationForm, { foreignKey: 'formId' });

ApplicationForm.hasMany(Application, { foreignKey: 'formId' });
Application.belongsTo(ApplicationForm, { foreignKey: 'formId' });

Application.hasMany(ApplicationResponse, { foreignKey: 'applicationId' });
ApplicationResponse.belongsTo(Application, { foreignKey: 'applicationId' });

Question.hasMany(ApplicationResponse, { foreignKey: 'questionId' });
ApplicationResponse.belongsTo(Question, { foreignKey: 'questionId' });

Application.hasMany(ApplicationStep, { foreignKey: 'applicationId' });
ApplicationStep.belongsTo(Application, { foreignKey: 'applicationId' });

Application.hasMany(StoredFile, { foreignKey: 'applicationId' });
StoredFile.belongsTo(Application, { foreignKey: 'applicationId' });

module.exports = {
  sequelize,
  User,
  ApplicationForm,
  Question,
  Application,
  ApplicationResponse,
  ApplicationStep,
  StoredFile,
};
