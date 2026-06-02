import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useStudentStore } from '../store/useStudentStore';
import { actionCenterKey } from './useActionCenter';

export function useSSE(studentId: string): void {
  const queryClient = useQueryClient();
  const setSseConnected = useStudentStore((s) => s.setSseConnected);

  useEffect(() => {
    const es = new EventSource(`/sse/${studentId}`);

    es.addEventListener('connected', () => setSseConnected(true));

    es.addEventListener('task_updated', () => {
      queryClient.invalidateQueries({ queryKey: actionCenterKey(studentId) });
    });

    es.onerror = () => setSseConnected(false);

    return () => {
      es.close();
      setSseConnected(false);
    };
  }, [studentId, queryClient, setSseConnected]);
}
