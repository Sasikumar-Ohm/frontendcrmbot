import type { Product } from '@/domain/entities/Product'
import type { Page, ProductFormData } from '@/shared/types'

export interface ProductFilters {
  category?: string
  page?: number
  size?: number
}

export interface IProductRepository {
  findAll(filters: ProductFilters): Promise<Page<Product>>
  create(data: ProductFormData): Promise<Product>
  update(id: string, data: ProductFormData): Promise<Product>
  delete(id: string): Promise<void>
  toggle(id: string): Promise<Product>
  uploadImage(id: string, file: File): Promise<Product>
}
