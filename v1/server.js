const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const config = require('./src/config');

// Route imports
const ordersRouter        = require('./src/routes/orders');
const shopsRouter         = require('./src/routes/shops');
const customersRouter     = require('./src/routes/customers');
const logsRouter          = require('./src/routes/logs');
const { router: webhookRouter } = require('./src/routes/webhook');
const notificationsRouter = require('./src/routes/notifications');

const app = express();

// ─── Middleware ───────────────────────────────────────
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'public')));

// ─── API Routes ───────────────────────────────────────
app.use('/api/orders',        ordersRouter);
app.use('/api/shops',         shopsRouter);
app.use('/api/customers',     customersRouter);
app.use('/api/logs',          logsRouter);
app.use('/api/webhook',       webhookRouter);
app.use('/api/notifications', notificationsRouter);

// ─── Health Check ─────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    system: config.SYSTEM_NAME,
    timestamp: new Date().toISOString(),
  });
});

// ─── Fallback: serve index.html for any unknown non-API route ───
app.get('/{*path}', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ─── 404 Catch-all for API ────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// ─── Global Error Handler ────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error', message: err.message });
});

// ─── Start Server ────────────────────────────────────
app.listen(config.PORT, () => {
  console.log(`\n🚀  ${config.SYSTEM_NAME}`);
  console.log(`    Running on   → http://localhost:${config.PORT}`);
  console.log(`    Admin        → http://localhost:${config.PORT}/admin.html`);
  console.log(`    Shop Panel   → http://localhost:${config.PORT}/shop.html`);
  console.log(`    Order Form   → http://localhost:${config.PORT}/order.html`);
  console.log(`    Process Map  → http://localhost:${config.PORT}/process-map.html\n`);
});

module.exports = app;
