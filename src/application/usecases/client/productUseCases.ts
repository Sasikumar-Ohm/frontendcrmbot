import { productService, type ProductFilters } from '@/infrastructure/http/client/productService'
import type { ProductFormData } from '@/shared/types'

export async function getProductsUseCase(filters: ProductFilters) {
  return productService.getAll(filters)
}

export async function createProductUseCase(data: ProductFormData, imageFile?: File) {
  if (!data.name?.trim()) throw new Error('Product name is required')
  if (!data.price || data.price <= 0) throw new Error('Price must be greater than 0')
  const product = await productService.create(data)
  if (imageFile) {
    await productService.uploadImage(product.id, imageFile)
  }
  return product
}

export async function updateProductUseCase(id: string, data: ProductFormData, imageFile?: File) {
  if (!data.name?.trim()) throw new Error('Product name is required')
  if (!data.price || data.price <= 0) throw new Error('Price must be greater than 0')
  const product = await productService.update(id, data)
  if (imageFile) {
    await productService.uploadImage(product.id, imageFile)
  }
  return product
}

export async function deleteProductUseCase(id: string) {
  return productService.delete(id)
}

export async function toggleProductAvailabilityUseCase(id: string) {
  return productService.toggle(id)
}
