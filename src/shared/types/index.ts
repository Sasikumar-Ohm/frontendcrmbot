// ─── Auth ────────────────────────────────────────────────────────────────────
export interface LoginRequest {
  email: string
  password: string
}

export interface SignupRequest {
  businessName: string
  ownerName: string
  email: string
  password: string
  whatsappPhoneId?: string
  whatsappAccessToken?: string
  whatsappPhoneNumber?: string
  deliveryCharge?: number
}

export interface AuthResponse {
  accessToken: string
  refreshToken: string
  tokenType: string
  userId: string
  tenantId: string
  email: string
  role: 'CLIENT' | 'SUPER_ADMIN'
  plan?: string
}

export interface RefreshResponse {
  accessToken: string
}

// ─── Pagination ───────────────────────────────────────────────────────────────
export interface Page<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}

// ─── API Error ────────────────────────────────────────────────────────────────
export interface ApiError {
  timestamp: string
  status: number
  error: string
  details?: string
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
export interface TopProduct {
  id: string
  name: string
  totalSold: number
  price: number
  imageUrl?: string
}

export interface DashboardData {
  todayRevenue: number
  todayOrders: number
  pendingOrders: number
  totalCustomers: number
  topProducts: TopProduct[]
}

// ─── Orders ──────────────────────────────────────────────────────────────────
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'DISPATCHED' | 'DELIVERED' | 'CANCELLED'
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED'
export type OrderSource = 'QR_SCAN' | 'DIRECT' | 'BROADCAST' | 'REPEAT'

export interface OrderItem {
  productCode: string
  name: string
  qty: number
  price: number
  total: number
}

export interface OrderResponse {
  id: string
  orderNumber: string
  customerId: string
  itemsJson: OrderItem[]
  subtotal: number
  deliveryCharge: number
  totalAmount: number
  deliveryAddress: string
  status: OrderStatus
  paymentStatus: PaymentStatus
  source: OrderSource
  razorpayPaymentLinkUrl?: string
  createdAt: string
  updatedAt: string
}

// ─── Products ─────────────────────────────────────────────────────────────────
export interface ProductResponse {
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
  productUrl?: string
  sku?: string
  unit?: string
  taxPercent?: number
  discountPercent?: number
}

export interface ProductFormData {
  name: string
  description?: string
  price: number
  category?: string
  productCode?: string
  stockQuantity: number
  isAvailable: boolean
  sku?: string
  unit?: string
  taxPercent?: number
  discountPercent?: number
}

// ─── Customers ────────────────────────────────────────────────────────────────
export interface CustomerResponse {
  id: string
  waId: string
  name: string
  phone: string
  totalOrders: number
  totalSpent: number
  lastOrderAt?: string
  optedOut: boolean
  createdAt: string
}

export interface CustomerDetail {
  customer: CustomerResponse
  orders: OrderResponse[]
}

// ─── QR Codes ─────────────────────────────────────────────────────────────────
export interface QrCodeResponse {
  id: string
  productId: string
  productName: string
  productCode: string
  deepLink: string
  imageUrl: string
  scanCount: number
  createdAt: string
}

// ─── Broadcasts ───────────────────────────────────────────────────────────────
export type BroadcastStatus = 'DRAFT' | 'SENDING' | 'COMPLETED' | 'FAILED'
export type TargetSegment = 'ALL' | 'REPEAT' | 'INACTIVE_30D'

export interface BroadcastResponse {
  id: string
  title: string
  message: string
  targetSegment: TargetSegment
  status: BroadcastStatus
  sentCount: number
  createdAt: string
}

export interface BroadcastFormData {
  title: string
  message: string
  targetSegment: TargetSegment
}

// ─── Analytics ────────────────────────────────────────────────────────────────
export interface AnalyticsSeries {
  date: string
  revenue: number
  orderCount: number
}

export interface AnalyticsResponse {
  from: string
  to: string
  series: AnalyticsSeries[]
  newCustomers: number
}

// ─── Settings ─────────────────────────────────────────────────────────────────
export type PaymentGateway = 'RAZORPAY' | 'CCAVENUE'

export interface ClientSettings {
  plan?: string
  greetingMessage: string
  closedMessage: string
  deliveryCharge: number
  upiId: string
  botOpenTime: string
  botCloseTime: string
  reorderReminderEnabled: boolean
  reorderReminderDays: number
  whatsappAccessToken?: string
  whatsappPhoneId?: string
  whatsappPhoneNumber?: string
  // Email campaigns
  senderName?: string
  replyToEmail?: string
  // Payment gateway
  paymentGateway?: PaymentGateway
  razorpayKeyId?: string
  razorpayKeySecret?: string
  ccavenueMerchantId?: string
  ccavenueAccessCode?: string
  ccavenueWorkingKey?: string
}

// ─── Admin ────────────────────────────────────────────────────────────────────
export type Plan = 'BASIC' | 'PRO' | 'ENTERPRISE'
export type PlanStatus = 'ACTIVE' | 'TRIAL' | 'SUSPENDED'

export interface AdminDashboardData {
  totalTenants: number
  activeTenants: number
  totalUsers: number
  totalOrders: number
  totalCustomers: number
}

export interface TenantResponse {
  id: string
  businessName: string
  whatsappPhoneNumber: string
  whatsappPhoneId: string
  plan: Plan
  planStatus: PlanStatus
  isActive: boolean
  createdAt: string
  totalOrders: number
  totalCustomers: number
  ownerName?: string
  email?: string
}

export interface CreateClientFormData {
  businessName: string
  ownerName: string
  email: string
  password: string
  whatsappPhoneId: string
  whatsappPhoneNumber: string
  whatsappAccessToken: string
  plan: Plan
  deliveryCharge: number
}

export interface BotHealthEntry {
  tenantId: string
  businessName: string
  activeSessions: number
  isActive: boolean
  planStatus: PlanStatus
}

// ─── Customer Notes & Timeline ───────────────────────────────────────────────
export interface CustomerNoteResponse {
  id: string
  customerId: string
  content: string
  createdBy: string
  createdAt: string
  updatedAt: string
}

export interface CustomerActivityResponse {
  id: string
  type: string
  description: string
  referenceId?: string
  referenceType?: string
  createdAt: string
}

// ─── Deals ────────────────────────────────────────────────────────────────────
export type DealStage = 'NEW' | 'CONTACTED' | 'PROPOSAL' | 'NEGOTIATION' | 'WON' | 'LOST'

export interface DealResponse {
  id: string
  title: string
  value?: number
  currency: string
  stage: DealStage
  priority: 'LOW' | 'MEDIUM' | 'HIGH'
  customerId?: string
  leadId?: string
  assignedTo?: string
  assignedToName?: string
  expectedCloseDate?: string
  closedAt?: string
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface PipelineSummary {
  stages: Record<DealStage, { count: number; value: number }>
}

export interface DealRequest {
  title: string
  value?: number
  stage?: DealStage
  priority?: string
  customerId?: string
  leadId?: string
  assignedTo?: string
  expectedCloseDate?: string
  notes?: string
}

// ─── Tasks ────────────────────────────────────────────────────────────────────
export interface CrmTaskResponse {
  id: string
  title: string
  description?: string
  type: 'TASK' | 'CALL' | 'EMAIL' | 'FOLLOW_UP' | 'MEETING' | 'DEMO'
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'
  priority: 'LOW' | 'MEDIUM' | 'HIGH'
  assignedTo?: string
  customerId?: string
  dealId?: string
  leadId?: string
  dueAt?: string
  completedAt?: string
  createdBy?: string
  createdAt: string
  updatedAt: string
  overdue: boolean
}

export interface TaskSummary {
  pending: number
  inProgress: number
  completed: number
  overdue: number
}

export interface TaskRequest {
  title: string
  description?: string
  type?: string
  priority?: string
  assignedTo?: string
  customerId?: string
  dealId?: string
  leadId?: string
  dueAt?: string
}

// ─── CRM Analytics ────────────────────────────────────────────────────────────
export interface CrmDashboard {
  orders: {
    today: number
    pending: number
    todayRevenue: number
    totalRevenue: number
    avgOrderValue: number
    byStatus: Record<string, number>
  }
  customers: { total: number; repeat: number; totalSpent: number }
  leads: { total: number; new: number; contacted: number; qualified: number; converted: number; lost: number }
  deals: { pipeline: Record<string, { count: number; value: number }> }
  tasks: { pending: number; inProgress: number; completed: number; overdue: number }
}

export interface DealPipelineReport {
  stages: Record<string, { count: number; value: number }>
  totalOpenValue?: number
}

// ─── Email Campaigns ──────────────────────────────────────────────────────────
export interface EmailCampaignResponse {
  id: string
  name: string
  subject: string
  body: string
  status: 'DRAFT' | 'SCHEDULED' | 'SENDING' | 'SENT' | 'FAILED' | 'CANCELLED'
  audience: 'ALL_CUSTOMERS' | 'REPEAT_CUSTOMERS' | 'LEADS' | 'CUSTOM'
  scheduledAt?: string
  sentAt?: string
  totalRecipients: number
  sentCount: number
  failedCount: number
  createdBy?: string
  createdAt: string
  updatedAt: string
}

export interface EmailCampaignRequest {
  name: string
  subject: string
  body: string
  audience: string
  scheduledAt?: string
  customEmails?: string[]
}

// ─── Team ─────────────────────────────────────────────────────────────────────
export interface TeamMemberResponse {
  id: string
  tenantId: string
  userId?: string
  email: string
  name?: string
  teamRole: 'OWNER' | 'ADMIN' | 'AGENT'
  isActive: boolean
  invitedBy?: string
  invitePending: boolean
  joinedAt?: string
  createdAt: string
}

// ─── Tenant Payments ─────────────────────────────────────────────────────────
export interface TenantPaymentResponse {
  id: string
  tenantId: string
  amount: number
  plan: Plan
  planStatus: PlanStatus
  validFrom: string
  validUntil?: string
  paymentMethod?: string
  referenceNumber?: string
  notes?: string
  recordedBy?: string
  createdAt: string
}

export interface TenantPaymentRequest {
  amount: number
  plan: Plan
  planStatus: PlanStatus
  validFrom: string
  validUntil?: string
  paymentMethod?: string
  referenceNumber?: string
  notes?: string
}

// ─── Call Logs ────────────────────────────────────────────────────────────────
export type CallDirection = 'INBOUND' | 'OUTBOUND'
export type CallStatus = 'ANSWERED' | 'NO_ANSWER' | 'BUSY' | 'VOICEMAIL'

export interface CallLogResponse {
  id: string
  tenantId: string
  customerId?: string
  leadId?: string
  dealId?: string
  direction: CallDirection
  status: CallStatus
  durationMinutes?: number
  notes?: string
  nextAction?: string
  calledBy?: string
  calledAt: string
  createdAt: string
}

export interface CallLogRequest {
  customerId?: string
  leadId?: string
  dealId?: string
  direction: CallDirection
  status: CallStatus
  durationMinutes?: number
  notes?: string
  nextAction?: string
  calledAt?: string
}

// ─── Companies ────────────────────────────────────────────────────────────────
export interface CompanyResponse {
  id: string
  tenantId: string
  name: string
  industry?: string
  website?: string
  phone?: string
  email?: string
  address?: string
  gstNumber?: string
  annualRevenue?: number
  employeeCount?: number
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface CompanyRequest {
  name: string
  industry?: string
  website?: string
  phone?: string
  email?: string
  address?: string
  gstNumber?: string
  annualRevenue?: number
  employeeCount?: number
  notes?: string
}

// ─── Support Tickets ─────────────────────────────────────────────────────────
export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED'
export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'

export interface TicketResponse {
  id: string
  ticketNumber: string
  subject: string
  description?: string
  status: TicketStatus
  priority: TicketPriority
  customerId?: string
  leadId?: string
  assignedTo?: string
  assignedToName?: string
  dueAt?: string
  resolvedAt?: string
  closedAt?: string
  createdBy?: string
  createdAt: string
  updatedAt: string
  aiCategory?: string
}

export interface TicketRequest {
  subject: string
  description?: string
  priority?: TicketPriority
  customerId?: string
  leadId?: string
  assignedTo?: string
  dueAt?: string
}

export interface TicketComment {
  id: string
  ticketId: string
  content: string
  isInternal: boolean
  authorEmail: string
  createdAt: string
}

// ─── Documents ────────────────────────────────────────────────────────────────
export interface DocumentResponse {
  id: string
  name: string
  type: string
  url: string
  sizeBytes?: number
  uploadedBy?: string
  createdAt: string
}

// ─── Quotations ───────────────────────────────────────────────────────────────
export type QuotationStatus = 'DRAFT' | 'SENT' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED'

export interface QuotationItemResponse {
  id: string
  productId?: string
  description: string
  quantity: number
  unitPrice: number
  discountPercent: number
  taxPercent: number
  lineTotal: number
  sortOrder: number
}

export interface QuotationResponse {
  id: string
  quoteNumber: string
  title: string
  status: QuotationStatus
  currency: string
  dealId?: string
  customerId?: string
  leadId?: string
  subtotal: number
  discountAmount: number
  taxAmount: number
  total: number
  notes?: string
  terms?: string
  validUntil?: string
  sentAt?: string
  acceptedAt?: string
  createdBy?: string
  createdAt: string
  items: QuotationItemResponse[]
}

export interface QuotationItemRequest {
  productId?: string
  description: string
  quantity: number
  unitPrice: number
  discountPercent?: number
  taxPercent?: number
  sortOrder?: number
}

export interface QuotationRequest {
  title: string
  dealId?: string
  customerId?: string
  leadId?: string
  currency?: string
  notes?: string
  terms?: string
  validUntil?: string
  items: QuotationItemRequest[]
}

// ─── WebSocket Events ─────────────────────────────────────────────────────────
export interface WsNewOrderEvent {
  event: 'NEW_ORDER'
  orderId: string
  orderNumber: string
}

export interface WsOrderStatusEvent {
  orderId: string
  status: OrderStatus
}

export interface WsPaymentEvent {
  orderId: string
  amount: number
  event: 'PAYMENT_CONFIRMED'
}
