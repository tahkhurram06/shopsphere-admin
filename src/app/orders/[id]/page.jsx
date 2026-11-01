'use client';
import { useEffect, useState } from 'react';
import { use } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import StatusDropdown from '@/components/StatusDropdown';
import Breadcrumbs from '@/components/Breadcrumbs';
import EmptyState from '@/components/EmptyState';

export default function OrderDetailPage({ params }) {
  const { id } = use(params);
  const { token } = useAuth();
  const { toast } = useToast();
  const [order, setOrder] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);

  const fetchOrder = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 404) {
        setNotFound(true);
        return;
      }
      if (!res.ok) throw new Error('Failed to load order');
      const data = await res.json();
      setOrder(data);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    if (token) fetchOrder();
  }, [token, id]);

  const handleStatusChange = async (status) => {
    setUpdating(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Failed to update status');
      await fetchOrder();
      toast({ message: `Order marked ${status}.`, type: 'success' });
    } catch (err) {
      setError(err.message);
      toast({ message: err.message, type: 'error' });
    } finally {
      setUpdating(false);
    }
  };

  if (notFound) {
    return (
      <div>
        <Breadcrumbs items={[{ label: 'Orders', href: '/orders' }, { label: 'Not found' }]} />
        <EmptyState
          title="Order not found"
          description="This order may have been removed, or the link is incorrect."
          actionLabel="Back to orders"
          actionHref="/orders"
        />
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Breadcrumbs items={[{ label: 'Orders', href: '/orders' }, { label: 'Error' }]} />
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20 text-gray-400 text-sm">
        <span className="w-5 h-5 border-2 border-gray-200 border-t-gray-900 rounded-full animate-spin" />
        Loading...
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up">
      <Breadcrumbs
        items={[
          { label: 'Orders', href: '/orders' },
          { label: `#${order._id.slice(-6)}` },
        ]}
      />

      <Link
        href="/orders"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-900 hover:text-white rounded-lg px-3 py-1.5 transition-all duration-150 active:scale-95 mb-6"
      >
        ← Back to orders
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-xl md:text-2xl font-medium text-gray-900 mb-1">
            Order #{order._id.slice(-6)}
          </h1>
          <p className="text-sm text-gray-400">
            Placed {new Date(order.createdAt).toLocaleDateString()} by {order.user?.name || 'Unknown'}
          </p>
        </div>
        <StatusDropdown value={order.status} onChange={handleStatusChange} disabled={updating} />
      </div>

      <div className="grid md:grid-cols-[1.6fr_1fr] gap-4">
        <div className="border border-gray-200 rounded-2xl p-5 md:p-6">
          <h3 className="text-sm font-medium text-gray-900 mb-4">Items</h3>
          <div className="flex flex-col divide-y divide-gray-100">
            {order.items.map((item) => (
              <div key={item._id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                <div>
                  <p className="text-sm text-gray-900 font-medium">{item.name}</p>
                  <p className="text-xs text-gray-400">
                    ${item.price.toFixed(2)} × {item.quantity}
                  </p>
                </div>
                <p className="text-sm text-gray-900">${(item.price * item.quantity).toFixed(2)}</p>
              </div>
            ))}
          </div>
          <div className="border-t border-gray-200 mt-4 pt-4 flex justify-between items-center">
            <span className="text-sm font-medium text-gray-900">Total</span>
            <span className="text-lg font-medium text-gray-900">${order.totalPrice.toFixed(2)}</span>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="border border-gray-200 rounded-2xl p-5 md:p-6">
            <h3 className="text-sm font-medium text-gray-900 mb-3">Shipping address</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              {order.shippingAddress?.address}
              <br />
              {order.shippingAddress?.city}, {order.shippingAddress?.postalCode}
              <br />
              {order.shippingAddress?.country}
            </p>
          </div>

          <div className="border border-gray-200 rounded-2xl p-5 md:p-6">
            <h3 className="text-sm font-medium text-gray-900 mb-3">Payment</h3>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Status</span>
              <span
                className={`text-xs px-2.5 py-1 rounded-full ${
                  order.isPaid ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'
                }`}
              >
                {order.isPaid ? 'Paid' : 'Unpaid'}
              </span>
            </div>
            {order.paidAt && (
              <div className="flex items-center justify-between text-sm mt-2">
                <span className="text-gray-500">Paid on</span>
                <span className="text-gray-900">{new Date(order.paidAt).toLocaleDateString()}</span>
              </div>
            )}
            {order.stripeSessionId && (
              <div className="flex items-center justify-between text-sm mt-2">
                <span className="text-gray-500">Stripe session</span>
                <span
                  className="text-xs text-gray-400 font-mono truncate max-w-[140px]"
                  title={order.stripeSessionId}
                >
                  {order.stripeSessionId}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}