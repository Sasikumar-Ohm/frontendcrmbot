export interface Product {
  id: string
  name: string
  description?: string
  price: number
  category?: string
  productCode: string
  imageUrl?: string
  whatsappMediaId?: string
  stockQuantity: number
  isAvailable: boolean
  createdAt: string
}
