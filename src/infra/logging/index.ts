import winston from 'winston';

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}

export const log = {
  info: (message: string, metadata?: any) => {
    logger.info(message, metadata);
  },
  error: (message: string, metadata?: any) => {
    logger.error(message, metadata);
  },
  warn: (message: string, metadata?: any) => {
    logger.warn(message, metadata);
  },
  debug: (message: string, metadata?: any) => {
    logger.debug(message, metadata);
  }
};
