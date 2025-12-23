const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ApplicationStep = sequelize.define(
    'ApplicationStep',
    {
      id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
      applicationId: { type: DataTypes.BIGINT, allowNull: false, field: 'application_id' },
      stepName: { type: DataTypes.STRING, allowNull: false, field: 'step_name' },
      data: { type: DataTypes.JSONB, allowNull: false },
      createdAt: { type: DataTypes.DATE, allowNull: false, field: 'created_at', defaultValue: DataTypes.NOW },
      updatedAt: { type: DataTypes.DATE, allowNull: false, field: 'updated_at', defaultValue: DataTypes.NOW },
    },
    {
      tableName: 'application_steps',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      indexes: [{ unique: true, fields: ['application_id', 'step_name'] }],
    }
  );

  return ApplicationStep;
};
