import { ActionCenterData, TaskStatus } from '../types';

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(body.error ?? `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function fetchActionCenter(studentId: string): Promise<ActionCenterData> {
  const res = await fetch(`/students/${studentId}/action-center`);
  return handleResponse<ActionCenterData>(res);
}

export async function updateTaskStatus(
  taskId: string,
  status: TaskStatus
): Promise<{ task: ActionCenterData['tasks'][0] }> {
  const res = await fetch(`/tasks/${taskId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  return handleResponse(res);
}
