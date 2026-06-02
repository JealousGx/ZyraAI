import morgan from 'morgan';
import { Request } from 'express';

// ANSI helpers — no extra dependency
const dim    = (s: string) => `\x1b[2m${s}\x1b[0m`;
const cyan   = (s: string) => `\x1b[36m${s}\x1b[0m`;
const green  = (s: string) => `\x1b[32m${s}\x1b[0m`;
const yellow = (s: string) => `\x1b[33m${s}\x1b[0m`;
const red    = (s: string) => `\x1b[31m${s}\x1b[0m`;

function colorMethod(m: string): string {
  if (m === 'GET')                      return cyan(m);
  if (m === 'POST')                     return green(m);
  if (m === 'PUT' || m === 'PATCH')     return yellow(m);
  if (m === 'DELETE')                   return red(m);
  return m;
}

function colorStatus(s: string): string {
  const n = parseInt(s, 10);
  if (n >= 500) return red(s);
  if (n >= 400) return yellow(s);
  if (n >= 300) return cyan(s);
  return green(s);
}

function colorTime(ms: string): string {
  const n = parseFloat(ms);
  if (n > 500) return red(`${ms}ms`);
  if (n > 100) return yellow(`${ms}ms`);
  return dim(`${ms}ms`);
}

morgan.token('request-id', (req: Request) => req.requestId ?? '-');

export const requestLogger = morgan((tokens, req, res) => {
  const id     = dim(`[${tokens['request-id'](req, res) ?? '-'}]`);
  const method = colorMethod(tokens.method(req, res) ?? '');
  const url    = tokens.url(req, res) ?? '';
  const status = colorStatus(tokens.status(req, res) ?? '0');
  const time   = colorTime(tokens['response-time'](req, res) ?? '0');
  const size   = dim(tokens.res(req, res, 'content-length') ?? '-');

  return `${id} ${method} ${url} ${status} ${time} ${size}`;
});
