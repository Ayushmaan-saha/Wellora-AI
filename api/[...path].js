// Vercel Catch-all Serverless Function for /api/* routes
const app = require('../server/src/server');

module.exports = (req, res) => {
  return app(req, res);
};
