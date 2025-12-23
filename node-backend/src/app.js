const express = require('express');

const authRoutes = require('./routes/authRoutes');
const formRoutes = require('./routes/formRoutes');
const questionRoutes = require('./routes/questionRoutes');
const applicationRoutes = require('./routes/applicationSubmitRoutes');
const userRoutes = require('./routes/userRoutes');
const adminRoutes = require('./routes/adminRoutes');

function createApp() {
  const app = express();

  app.use(express.json({ limit: '2mb' }));

  app.get('/health', (req, res) => res.json({ ok: true }));

  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/form', formRoutes);
  app.use('/api/question', questionRoutes);
  app.use('/api/application', applicationRoutes);
  app.use('/api/admin', adminRoutes);

  app.use((err, req, res, next) => {
    const status = err.statusCode || 500;
    return res.status(status).json({ error: err.message || 'Internal Server Error' });
  });

  return app;
}

module.exports = { createApp };
