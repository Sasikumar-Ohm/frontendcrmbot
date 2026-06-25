import { useEffect, useRef } from 'react'
// import { Client } from '@stomp/stompjs'
// import SockJS from 'sockjs-client'
import { useQueryClient } from '@tanstack/react-query'
import { useAppDispatch, useAppSelector } from '@/infrastructure/store/hooks'
import { addToast, incrementPendingOrders } from '@/infrastructure/store/slices/uiSlice'
import type { WsNewOrderEvent, WsOrderStatusEvent, WsPaymentEvent } from '@/shared/types'
import { formatCurrency } from '@/shared/lib/utils'

export function useWebSocket() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  const { isAuthenticated, role, accessToken, tenantId } = useAppSelector(s => s.auth)
  const clientRef = useRef<null>(null)

  useEffect(() => {
    // WebSocket disabled — SockJS/STOMP requires nginx proxy WebSocket support on the server
    // Uncomment when backend proxy is configured with:
    //   proxy_http_version 1.1;
    //   proxy_set_header Upgrade $http_upgrade;
    //   proxy_set_header Connection "upgrade";

    // if (!isAuthenticated || role !== 'CLIENT' || !accessToken || !tenantId) return

    // const stompClient = new Client({
    //   webSocketFactory: () => new SockJS('https://botapi.ohmaihealth.cloud/ws'),
    //   connectHeaders: { Authorization: `Bearer ${accessToken}` },
    //   reconnectDelay: 5000,
    //   onConnect: () => {
    //     stompClient.subscribe(`/topic/tenant/${tenantId}/orders`, (msg) => {
    //       const data: WsNewOrderEvent = JSON.parse(msg.body)
    //       if (data.event === 'NEW_ORDER') {
    //         dispatch(addToast({
    //           type: 'info',
    //           title: `New order #${data.orderNumber} received!`,
    //         }))
    //         dispatch(incrementPendingOrders())
    //         queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    //         queryClient.invalidateQueries({ queryKey: ['orders'] })
    //       }
    //     })

    //     stompClient.subscribe(`/topic/tenant/${tenantId}/payments`, (msg) => {
    //       const data: WsPaymentEvent = JSON.parse(msg.body)
    //       if (data.event === 'PAYMENT_CONFIRMED') {
    //         dispatch(addToast({
    //           type: 'success',
    //           title: `Payment of ${formatCurrency(data.amount)} confirmed!`,
    //         }))
    //         queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    //       }
    //     })
    //   },
    // })

    // stompClient.activate()
    // clientRef.current = stompClient

    // return () => {
    //   stompClient.deactivate()
    //   clientRef.current = null
    // }
  }, [isAuthenticated, role, accessToken, tenantId, dispatch, queryClient])
}
