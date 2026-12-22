// Vercel Serverless Function — wraps Express app for /api routes
const app = require('../server/src/server');

module.exports = (req, res) => {
  return app(req, res);
};
