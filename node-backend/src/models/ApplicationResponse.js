const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ApplicationResponse = sequelize.define(
    'ApplicationResponse',
    {
      id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
      applicationId: { type: DataTypes.BIGINT, allowNull: false, field: 'application_id' },
      questionId: { type: DataTypes.BIGINT, allowNull: false, field: 'question_id' },
      answer: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
      createdAt: { type: DataTypes.DATE, allowNull: false, field: 'created_at', defaultValue: DataTypes.NOW },
      updatedAt: { type: DataTypes.DATE, allowNull: false, field: 'updated_at', defaultValue: DataTypes.NOW },
      deletedAt: { type: DataTypes.DATE, allowNull: true, field: 'deleted_at' },
    },
    {
      tableName: 'application_responses',
      schema: 'public',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      deletedAt: 'deleted_at',
      paranoid: true,
      indexes: [
        { unique: true, fields: ['application_id', 'question_id'] },
        { fields: ['question_id'] },
      ],
    }
  );

  return ApplicationResponse;
};
