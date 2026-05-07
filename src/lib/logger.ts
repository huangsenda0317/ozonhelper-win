import { randomBytes } from 'crypto';

type LogLevel = 'info' | 'warn' | 'error';

interface LogEntry {
  level: LogLevel;
  message: string;
  traceId: string;
  spanId: string;
  timestamp: string;
  [key: string]: unknown;
}

function generateId(): string {
  return randomBytes(8).toString('hex');
}

function log(level: LogLevel, message: string, extra?: Record<string, unknown>): void {
  const entry: LogEntry = {
    level,
    message,
    traceId: (extra?.traceId as string) || generateId(),
    spanId: generateId(),
    timestamp: new Date().toISOString(),
    ...extra,
  };

  const output = JSON.stringify(entry);

  switch (level) {
    case 'error':
      console.error(output);
      break;
    case 'warn':
      console.warn(output);
      break;
    default:
      console.log(output);
  }
}

export const logger = {
  info: (message: string, extra?: Record<string, unknown>) => log('info', message, extra),
  warn: (message: string, extra?: Record<string, unknown>) => log('warn', message, extra),
  error: (message: string, extra?: Record<string, unknown>) => log('error', message, extra),
};
