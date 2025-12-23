const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Application = sequelize.define(
    'Application',
    {
      id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
      userId: { type: DataTypes.BIGINT, allowNull: false, field: 'user_id' },
      formId: { type: DataTypes.BIGINT, allowNull: false, field: 'form_id' },
      status: {
        type: DataTypes.ENUM('draft', 'pending', 'selected', 'rejected'),
        allowNull: false,
        defaultValue: 'draft',
      },
      submittedAt: { type: DataTypes.DATE, allowNull: true, field: 'submitted_at' },
      reviewedAt: { type: DataTypes.DATE, allowNull: true, field: 'reviewed_at' },
      rejectedReason: { type: DataTypes.STRING, allowNull: true, field: 'rejected_reason' },
      createdAt: { type: DataTypes.DATE, allowNull: false, field: 'created_at', defaultValue: DataTypes.NOW },
      updatedAt: { type: DataTypes.DATE, allowNull: false, field: 'updated_at', defaultValue: DataTypes.NOW },
      deletedAt: { type: DataTypes.DATE, allowNull: true, field: 'deleted_at' },
    },
    {
      tableName: 'applications',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      deletedAt: 'deleted_at',
      paranoid: true,
      indexes: [
  {
    unique: true,
    fields: ['user_id', 'form_id'],
  },
],
    }
  );

  return Application;
};
