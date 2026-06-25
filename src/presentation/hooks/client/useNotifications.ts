import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { notificationService } from '@/infrastructure/http/client/notificationService'

export function useNotifications(unreadOnly = false) {
  const [page, setPage] = useState(0)
  const query = useQuery({
    queryKey: ['notifications', page, unreadOnly],
    queryFn: () => notificationService.list({ page, size: 20, unreadOnly: unreadOnly || undefined }),
  })
  return { ...query, page, setPage }
}

export function useUnreadCount() {
  return useQuery({
    queryKey: ['notifications-unread-count'],
    queryFn: () => notificationService.list({ page: 0, size: 1, unreadOnly: true })
      .then(r => r.totalElements),
    staleTime: 30_000,
  })
}

export function useMarkRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => notificationService.markRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
      queryClient.invalidateQueries({ queryKey: ['notifications-unread-count'] })
    },
  })
}
