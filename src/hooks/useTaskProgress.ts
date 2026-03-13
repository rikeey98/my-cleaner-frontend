import { useQuery } from '@tanstack/react-query'
import { api } from '../api'

const ACTIVE_STATUSES = ['WAITING', 'RUNNING', 'CANCELLING']

export function useTaskProgress(taskId: number | null) {
  return useQuery({
    queryKey: ['task', taskId],
    queryFn: () => api.getTask(taskId!),
    enabled: taskId !== null,
    refetchInterval: query => {
      const status = query.state.data?.status
      return status && ACTIVE_STATUSES.includes(status) ? 3000 : false
    },
  })
}
