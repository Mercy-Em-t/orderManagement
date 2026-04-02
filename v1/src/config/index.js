require('dotenv').config();

module.exports = {
  PORT: process.env.PORT || 3000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  SYSTEM_NAME: process.env.SYSTEM_NAME || 'Multi-Shop Ordering System',
};
