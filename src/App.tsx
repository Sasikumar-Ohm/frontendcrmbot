import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAppSelector } from '@/infrastructure/store/hooks'
import { useRefreshToken } from '@/presentation/hooks/useAuth'
import { ToastContainer } from '@/presentation/components/ui/Toast'
import { ProtectedRoute } from '@/presentation/router/ProtectedRoute'
import { ClientLayout } from '@/presentation/components/layout/ClientLayout'
import { AdminLayout } from '@/presentation/components/layout/AdminLayout'
import { LoginPage } from '@/presentation/pages/auth/LoginPage'
import { SignupPage } from '@/presentation/pages/auth/SignupPage'
import { DashboardPage } from '@/presentation/pages/client/DashboardPage'
import { OrdersPage } from '@/presentation/pages/client/OrdersPage'
import { ProductsPage } from '@/presentation/pages/client/ProductsPage'
import { CustomersPage } from '@/presentation/pages/client/CustomersPage'
import { QrCodesPage } from '@/presentation/pages/client/QrCodesPage'
import { BroadcastsPage } from '@/presentation/pages/client/BroadcastsPage'
import { AnalyticsPage } from '@/presentation/pages/client/AnalyticsPage'
import { SettingsPage } from '@/presentation/pages/client/SettingsPage'
import { LeadsPage } from '@/presentation/pages/client/LeadsPage'
import { NotificationsPage } from '@/presentation/pages/client/NotificationsPage'
import { WhatsAppConnectedPage } from '@/presentation/pages/client/WhatsAppConnectedPage'
import { ProductDetailPage } from '@/presentation/pages/public/ProductDetailPage'
import { AdminDashboardPage } from '@/presentation/pages/admin/AdminDashboardPage'
import { ClientsPage } from '@/presentation/pages/admin/ClientsPage'
import { BotHealthPage } from '@/presentation/pages/admin/BotHealthPage'
import { AdminSettingsPage } from '@/presentation/pages/admin/AdminSettingsPage'
import { CustomerDetailPage } from '@/presentation/pages/client/CustomerDetailPage'
import { DealsPage } from '@/presentation/pages/client/DealsPage'
import { TasksPage } from '@/presentation/pages/client/TasksPage'
import { EmailCampaignsPage } from '@/presentation/pages/client/EmailCampaignsPage'
import { TeamPage } from '@/presentation/pages/client/TeamPage'
import { CallLogsPage }   from '@/presentation/pages/client/CallLogsPage'
import { CompaniesPage }  from '@/presentation/pages/client/CompaniesPage'
import { TicketsPage }    from '@/presentation/pages/client/TicketsPage'
import { QuotationsPage } from '@/presentation/pages/client/QuotationsPage'
import { AcceptInvitePage } from '@/presentation/pages/auth/AcceptInvitePage'
import { UpgradeModal } from '@/presentation/components/ui/UpgradeModal'
import { PlanProtectedRoute } from '@/presentation/router/PlanProtectedRoute'

function App() {
  const isAuthenticated = useAppSelector(s => s.auth.isAuthenticated)
  const refresh = useRefreshToken()

  useEffect(() => {
    if (!isAuthenticated) return
    const timer = setInterval(async () => {
      try { await refresh() } catch { /* axios interceptor handles 401 logout */ }
    }, 14 * 60 * 1000)
    return () => clearInterval(timer)
  }, [isAuthenticated])

  return (
    <>
      <ToastContainer />
      <UpgradeModal />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/accept-invite" element={<AcceptInvitePage />} />
        <Route path="/whatsapp-connected" element={<WhatsAppConnectedPage />} />
        <Route path="/products/:tenantId/:productId" element={<ProductDetailPage />} />

        {/* Client portal */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute requiredRole="CLIENT">
              <ClientLayout />
            </ProtectedRoute>
          }
        >
          {/* Free — no plan gate */}
          <Route index element={<DashboardPage />} />
          <Route path="orders"        element={<OrdersPage />} />
          <Route path="products"      element={<ProductsPage />} />
          <Route path="companies"     element={<CompaniesPage />} />
          <Route path="analytics"     element={<AnalyticsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />

          {/* PRO */}
          <Route path="customers"    element={<PlanProtectedRoute requiredPlan="PRO"><CustomersPage /></PlanProtectedRoute>} />
          <Route path="customers/:id" element={<PlanProtectedRoute requiredPlan="PRO"><CustomerDetailPage /></PlanProtectedRoute>} />
          <Route path="qrcodes"      element={<PlanProtectedRoute requiredPlan="PRO"><QrCodesPage /></PlanProtectedRoute>} />
          <Route path="broadcasts"   element={<PlanProtectedRoute requiredPlan="PRO"><BroadcastsPage /></PlanProtectedRoute>} />
          <Route path="settings"     element={<PlanProtectedRoute requiredPlan="PRO"><SettingsPage /></PlanProtectedRoute>} />
          <Route path="leads"        element={<PlanProtectedRoute requiredPlan="PRO"><LeadsPage /></PlanProtectedRoute>} />
          <Route path="deals"        element={<PlanProtectedRoute requiredPlan="PRO"><DealsPage /></PlanProtectedRoute>} />
          <Route path="tasks"        element={<PlanProtectedRoute requiredPlan="PRO"><TasksPage /></PlanProtectedRoute>} />
          <Route path="team"         element={<PlanProtectedRoute requiredPlan="PRO"><TeamPage /></PlanProtectedRoute>} />
          <Route path="call-logs"    element={<PlanProtectedRoute requiredPlan="PRO"><CallLogsPage /></PlanProtectedRoute>} />
          <Route path="tickets"      element={<PlanProtectedRoute requiredPlan="PRO"><TicketsPage /></PlanProtectedRoute>} />
          <Route path="quotations"   element={<PlanProtectedRoute requiredPlan="PRO"><QuotationsPage /></PlanProtectedRoute>} />

          {/* ENTERPRISE */}
          <Route path="email-campaigns" element={<PlanProtectedRoute requiredPlan="ENTERPRISE"><EmailCampaignsPage /></PlanProtectedRoute>} />
        </Route>

        {/* Admin portal */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="SUPER_ADMIN">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route path="clients" element={<ClientsPage />} />
          <Route path="bot-health" element={<BotHealthPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>

        {/* Default */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  )
}

export default App
