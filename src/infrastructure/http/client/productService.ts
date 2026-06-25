import { apiClient } from '@/shared/lib/axios'
import type { Page, ProductResponse, ProductFormData } from '@/shared/types'

export interface ProductFilters {
  category?: string
  page?: number
  size?: number
}

export const productService = {
  getAll: (filters: ProductFilters) =>
    apiClient.get<Page<ProductResponse>>('/client/products', { params: filters }).then(r => r.data),

  create: (data: ProductFormData) =>
    apiClient.post<ProductResponse>('/client/products', data).then(r => r.data),

  update: (id: string, data: ProductFormData) =>
    apiClient.put<ProductResponse>(`/client/products/${id}`, data).then(r => r.data),

  delete: (id: string) =>
    apiClient.delete(`/client/products/${id}`),

  toggle: (id: string) =>
    apiClient.patch<ProductResponse>(`/client/products/${id}/toggle`).then(r => r.data),

  uploadImage: (id: string, file: File) => {
    const form = new FormData()
    form.append('file', file)
    console.log(`[IMAGE UPLOAD] POST /client/products/${id}/image`, {
      fileName: file.name,
      fileType: file.type,
      fileSize: `${(file.size / 1024).toFixed(1)} KB`,
      curl: `curl -X POST https://botapi.ohmaihealth.cloud/api/v1/client/products/${id}/image -H "Authorization: Bearer <token>" -F "file=@${file.name}"`,
    })
    return apiClient.post<ProductResponse>(`/client/products/${id}/image`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(r => r.data)
  },
}
