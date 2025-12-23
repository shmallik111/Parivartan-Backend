const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const StoredFile = sequelize.define(
    'StoredFile',
    {
      id: { type: DataTypes.BIGINT, primaryKey: true, autoIncrement: true },
      applicationId: { type: DataTypes.BIGINT, allowNull: false, field: 'application_id' },
      filename: { type: DataTypes.STRING, allowNull: false },
      filePath: { type: DataTypes.STRING, allowNull: false, field: 'file_path' },
      createdAt: { type: DataTypes.DATE, allowNull: false, field: 'created_at', defaultValue: DataTypes.NOW },
    },
    {
      tableName: 'files',
      timestamps: false,
      indexes: [{ fields: ['application_id'] }],
    }
  );

  return StoredFile;
};
