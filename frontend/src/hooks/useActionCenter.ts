import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchActionCenter, updateTaskStatus } from '../api/client';
import { ActionCenterData, TaskStatus } from '../types';

export const actionCenterKey = (studentId: string) => ['action-center', studentId] as const;

export function useActionCenter(studentId: string) {
  return useQuery<ActionCenterData, Error>({
    queryKey: actionCenterKey(studentId),
    queryFn: () => fetchActionCenter(studentId),
    staleTime: 30_000,
  });
}

export function useUpdateTaskStatus(studentId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ taskId, status }: { taskId: string; status: TaskStatus }) =>
      updateTaskStatus(taskId, status),

    onMutate: async ({ taskId, status }) => {
      await queryClient.cancelQueries({ queryKey: actionCenterKey(studentId) });
      const previous = queryClient.getQueryData<ActionCenterData>(actionCenterKey(studentId));

      queryClient.setQueryData<ActionCenterData>(actionCenterKey(studentId), (old) => {
        if (!old) return old;
        const today = new Date();
        const tasks = old.tasks.map((t) =>
          t.id === taskId ? { ...t, status, updatedAt: new Date().toISOString() } : t
        );
        return {
          ...old,
          tasks,
          summary: {
            totalTasks: tasks.length,
            todoTasks: tasks.filter((t) => t.status === 'todo').length,
            completedTasks: tasks.filter((t) => t.status === 'completed').length,
            overdueTasks: tasks.filter(
              (t) => t.status !== 'completed' && new Date(t.dueDate) < today
            ).length,
          },
        };
      });

      return { previous };
    },

    onError: (_err, _vars, context) => {
      // Roll back optimistic update on failure
      if (context?.previous) {
        queryClient.setQueryData(actionCenterKey(studentId), context.previous);
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: actionCenterKey(studentId) });
    },
  });
}
