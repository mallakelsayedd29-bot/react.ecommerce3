import OrdersView from '@/components/OrdersView'

// the payment provider may send the user back to /allorders after paying
export default function AllOrdersPage() {
  return <OrdersView />
}
