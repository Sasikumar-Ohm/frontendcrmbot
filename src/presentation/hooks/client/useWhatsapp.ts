import { useQuery, useMutation } from '@tanstack/react-query'
import { whatsappService } from '@/infrastructure/http/client/whatsappService'

export function useWhatsAppStatus() {
  return useQuery({
    queryKey: ['whatsapp-status'],
    queryFn: whatsappService.getStatus,
    staleTime: 30_000,
  })
}

export function useWhatsAppConnect() {
  return useMutation({
    mutationFn: whatsappService.getConnectUrl,
  })
}
