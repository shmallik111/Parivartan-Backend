const { Sequelize } = require('sequelize');

function buildSequelize() {
  const {
    DB_HOST,
    DB_PORT,
    DB_NAME,
    DB_USER,
    DB_PASSWORD,
    DB_LOGGING,
  } = process.env;

  console.log('Connecting to database:', process.env.DB_NAME);

  return new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
    host: DB_HOST,
    port: DB_PORT ? Number(DB_PORT) : 5432,
    dialect: 'postgres',
    logging: DB_LOGGING === 'true' ? console.log : false,
    define: {
      schema: 'public',        // <-- Add this to specify schema explicitly
      freezeTableName: true,   // <-- Add this to disable pluralizing table names
    },
  });
}

module.exports = {
  buildSequelize,
};

