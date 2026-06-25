import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAppDispatch } from '@/infrastructure/store/hooks'
import { addToast } from '@/infrastructure/store/slices/uiSlice'
import {
  getQrCodesUseCase,
  generateQrCodeUseCase,
  downloadQrCodeUseCase,
  downloadAllQrCodesUseCase,
} from '@/application/usecases/client/qrCodeUseCases'
import { getErrorMessage } from '@/shared/lib/utils'

export function useQrCodes() {
  return useQuery({
    queryKey: ['qrcodes'],
    queryFn: getQrCodesUseCase,
  })
}

export function useGenerateQrCode() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (productId: string) => generateQrCodeUseCase(productId),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'QR code generated!' }))
      queryClient.invalidateQueries({ queryKey: ['qrcodes'] })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Generation failed', message: getErrorMessage(err) })),
  })
}

export function useDownloadQrCode() {
  const dispatch = useAppDispatch()
  return useMutation({
    mutationFn: ({ id, productCode }: { id: string; productCode: string }) =>
      downloadQrCodeUseCase(id, productCode),
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Download failed', message: getErrorMessage(err) })),
  })
}

export function useDownloadAllQrCodes() {
  const dispatch = useAppDispatch()
  return useMutation({
    mutationFn: downloadAllQrCodesUseCase,
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Download failed', message: getErrorMessage(err) })),
  })
}
