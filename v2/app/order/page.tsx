import { getShops } from '@/app/actions/queries';
import OrderForm from './order-form';

export const dynamic = 'force-dynamic';

export default async function OrderPage() {
  const shops = await getShops();

  return (
    <div className="space-y-12">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-black tracking-tight text-gradient">Place Your Order</h1>
        <p className="text-muted text-sm">Select a shop and browse their latest catalogue below.</p>
      </div>

      <OrderForm shops={shops} />
    </div>
  );
}
