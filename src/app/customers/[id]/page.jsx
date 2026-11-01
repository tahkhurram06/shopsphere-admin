'use client';
import { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import Breadcrumbs from '@/components/Breadcrumbs';
import EmptyState from '@/components/EmptyState';

export default function CustomerDetailPage({ params }) {
  const { id } = use(params);
  const { token } = useAuth();
  const [customer, setCustomer] = useState(null);
  const [orders, setOrders] = useState([]);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;

    const load = async () => {
      try {
        const [userRes, ordersRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/users/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        if (userRes.status === 404) {
          setNotFound(true);
          return;
        }
        if (!userRes.ok) throw new Error('Failed to load customer');
        if (!ordersRes.ok) throw new Error('Failed to load orders');

        const userData = await userRes.json();
        const allOrders = await ordersRes.json();

        setCustomer(userData);
        setOrders(
          (Array.isArray(allOrders) ? allOrders : []).filter(
            (o) => o.user?._id === id
          )
        );
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [token, id]);

  if (notFound) {
    return (
      <div>
        <Breadcrumbs items={[{ label: 'Customers', href: '/customers' }, { label: 'Not found' }]} />
        <EmptyState
          title="Customer not found"
          description="This customer may have been removed, or the link is incorrect."
          actionLabel="Back to customers"
          actionHref="/customers"
        />
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Breadcrumbs items={[{ label: 'Customers', href: '/customers' }, { label: 'Error' }]} />
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      </div>
    );
  }

  if (loading || !customer) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20 text-gray-400 text-sm">
        <span className="w-5 h-5 border-2 border-gray-200 border-t-gray-900 rounded-full animate-spin" />
        Loading...
      </div>
    );
  }

  const totalSpent = orders.reduce((sum, o) => sum + (o.totalPrice || 0), 0);
  const sortedOrders = [...orders].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  return (
    <div className="animate-fade-in-up">
      <Breadcrumbs items={[{ label: 'Customers', href: '/customers' }, { label: customer.name }]} />

      <Link
        href="/customers"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-900 hover:text-white rounded-lg px-3 py-1.5 transition-all duration-150 active:scale-95 mb-6"
      >
        ← Back to customers
      </Link>

      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-full bg-gray-900 text-white flex items-center justify-center text-sm font-medium shrink-0">
          {customer.name?.slice(0, 2).toUpperCase()}
        </div>
        <div>
          <h1 className="text-xl md:text-2xl font-medium text-gray-900 mb-0.5">{customer.name}</h1>
          <p className="text-sm text-gray-400">{customer.email}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 border border-gray-200 rounded-2xl overflow-hidden divide-y sm:divide-y-0 sm:divide-x divide-gray-200 mb-6 shadow-sm shadow-gray-900/[0.02]">
        <div className="p-5">
          <p className="text-xs text-gray-400 uppercase tracking-wide mb-2">Orders</p>
          <p className="text-2xl font-medium text-gray-900">{orders.length}</p>
        </div>
        <div className="p-5">
          <p className="text-xs text-gray-400 uppercase tracking-wide mb-2">Total spent</p>
          <p className="text-2xl font-medium text-gray-900">${totalSpent.toFixed(2)}</p>
        </div>
        <div className="p-5">
          <p className="text-xs text-gray-400 uppercase tracking-wide mb-2">Joined</p>
          <p className="text-2xl font-medium text-gray-900">
            {new Date(customer.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>

      <div className="border border-gray-200 rounded-2xl p-5 md:p-6 transition-shadow duration-300 hover:shadow-md hover:shadow-gray-900/[0.03]">
        <h3 className="text-sm font-medium text-gray-900 mb-4">Order history</h3>

        {sortedOrders.length === 0 ? (
          <p className="text-sm text-gray-400">This customer hasn't placed any orders yet.</p>
        ) : (
          <div className="flex flex-col divide-y divide-gray-100">
            {sortedOrders.map((order) => (
              <Link
                key={order._id}
                href={`/orders/${order._id}`}
                className="flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0 group"
              >
                <div className="min-w-0">
                  <p className="text-sm text-gray-900 font-medium group-hover:text-gray-600 transition-colors duration-150">
                    #{order._id.slice(-6)}
                  </p>
                  <p className="text-xs text-gray-400">
                    {new Date(order.createdAt).toLocaleDateString()} · {order.items.length} item
                    {order.items.length !== 1 ? 's' : ''}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`text-xs px-2.5 py-1 rounded-full capitalize ${
                      order.status === 'delivered'
                        ? 'bg-emerald-50 text-emerald-700'
                        : order.status === 'cancelled'
                        ? 'bg-red-50 text-red-700'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {order.status}
                  </span>
                  <span className="text-sm text-gray-900 font-medium w-16 text-right">
                    ${order.totalPrice.toFixed(2)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}