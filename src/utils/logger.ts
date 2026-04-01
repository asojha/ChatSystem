import { config } from '../config';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const logLevels: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

const currentLevel = logLevels[config.logging.level as LogLevel] || logLevels.info;

const formatMessage = (level: LogLevel, message: string, meta?: object): string => {
  const timestamp = new Date().toISOString();
  const metaStr = meta ? ` ${JSON.stringify(meta)}` : '';
  return `[${timestamp}] [${level.toUpperCase()}] ${message}${metaStr}`;
};

export const logger = {
  debug: (message: string, meta?: object) => {
    if (currentLevel <= logLevels.debug) {
      console.log(formatMessage('debug', message, meta));
    }
  },

  info: (message: string, meta?: object) => {
    if (currentLevel <= logLevels.info) {
      console.log(formatMessage('info', message, meta));
    }
  },

  warn: (message: string, meta?: object) => {
    if (currentLevel <= logLevels.warn) {
      console.warn(formatMessage('warn', message, meta));
    }
  },

  error: (message: string, meta?: object) => {
    if (currentLevel <= logLevels.error) {
      console.error(formatMessage('error', message, meta));
    }
  },
};
