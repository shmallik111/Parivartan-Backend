require('dotenv').config();

console.log('Connecting to DB:', {
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
});

const fs = require('fs');
const path = require('path');
const { createApp } = require('./app');
const { sequelize } = require('./models');

async function start() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be set and at least 32 characters long');
  }

  const uploadDir = path.resolve(process.env.UPLOAD_DIR || 'uploads');
  await fs.promises.mkdir(uploadDir, { recursive: true });

  await sequelize.authenticate();

  // if (process.env.DB_SYNC === 'true') {
  //   await sequelize.sync({ alter: false,force:false, logging: console.log });

  // }

  const app = createApp();
  const port = process.env.PORT ? Number(process.env.PORT) : 8080;
  app.listen(port, () => {
    process.stdout.write(`Server listening on http://localhost:${port}\n`);
  });
}

start().catch((e) => {
  process.stderr.write(`${e.stack || e.message}\n`);
  process.exit(1);
});
