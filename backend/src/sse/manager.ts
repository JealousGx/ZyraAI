import { Response } from 'express';

type SSEClient = Response;

const clients = new Map<string, Set<SSEClient>>();

export function addClient(studentId: string, res: SSEClient): void {
  if (!clients.has(studentId)) clients.set(studentId, new Set());
  clients.get(studentId)!.add(res);
}

export function removeClient(studentId: string, res: SSEClient): void {
  clients.get(studentId)?.delete(res);
}

export function emit(studentId: string, event: string, data: unknown): void {
  const subs = clients.get(studentId);
  if (!subs?.size) return;
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  subs.forEach((res) => res.write(payload));
}
