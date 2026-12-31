import { redactLogArgs } from './logger-redact.logic';

export type LogLevel = 'error' | 'warn' | 'info' | 'debug';

const LOG_PRIORITY: Record<LogLevel, number> = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
};

export const isDevelopment = process.env.NODE_ENV === 'development';

export function resolveLogLevel(): LogLevel {
  const configured = process.env.LOG_LEVEL?.toLowerCase();
  if (configured === 'error' || configured === 'warn' || configured === 'info' || configured === 'debug') {
    return configured;
  }
  return process.env.NODE_ENV === 'production' ? 'warn' : 'info';
}

export function shouldLog(level: LogLevel): boolean {
  return LOG_PRIORITY[level] <= LOG_PRIORITY[resolveLogLevel()];
}

export function devLog(...args: unknown[]) {
  if (process.env.NODE_ENV === 'development') {
    console.log(...redactLogArgs(args));
  }
}

export function devDebug(...args: unknown[]) {
  if (process.env.NODE_ENV === 'development') {
    console.debug(...redactLogArgs(args));
  }
}

export function devError(...args: unknown[]) {
  if (process.env.NODE_ENV === 'development') {
    console.error(...redactLogArgs(args));
  }
}
