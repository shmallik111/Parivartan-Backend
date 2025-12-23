const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Question = sequelize.define(
    'Question',
    {
      id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
      formId: { type: DataTypes.BIGINT, allowNull: false, field: 'form_id' },
      prompt: { type: DataTypes.TEXT, allowNull: false },
      type: {
        type: DataTypes.ENUM('text', 'number', 'boolean', 'single_select', 'multi_select'),
        allowNull: false,
        defaultValue: 'text',
      },
      options: { type: DataTypes.JSONB, allowNull: true },
      isKnockout: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_knockout' },
      knockoutCriteria: { type: DataTypes.JSONB, allowNull: true, field: 'knockout_criteria' },
      createdAt: { type: DataTypes.DATE, allowNull: false, field: 'created_at', defaultValue: DataTypes.NOW },
      updatedAt: { type: DataTypes.DATE, allowNull: false, field: 'updated_at', defaultValue: DataTypes.NOW },
      deletedAt: { type: DataTypes.DATE, allowNull: true, field: 'deleted_at' },
    },
    {
      tableName: 'questions',
      schema: 'public',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      deletedAt: 'deleted_at',
      paranoid: true,
      indexes: [
        { fields: ['form_id'] },
        { fields: ['is_knockout'] },
      ],
    }
  );

  return Question;
};
