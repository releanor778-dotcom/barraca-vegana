const rateLimit = require('express-rate-limit');

const createRateLimit = (windowMs = 15 * 60 * 1000, max = 100) => {
  return rateLimit({
    windowMs,
    max,
    message: {
      error: 'Muitas requisições. Tente novamente mais tarde.',
      retryAfter: Math.ceil(windowMs / 1000)
    },
    standardHeaders: true,
    legacyHeaders: false,
  });
};

// Limites específicos para endpoints críticos
const uploadLimit = createRateLimit(15 * 60 * 1000, 10); // 10 uploads por 15 minutos
const apiLimit = createRateLimit(15 * 60 * 1000, 100);   // 100 requisições por 15 minutos

module.exports = { createRateLimit, uploadLimit, apiLimit };
