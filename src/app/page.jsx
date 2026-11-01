"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import DashboardShell from "@/components/DashboardShell";
import StatCard from "@/components/StatCard";
import RevenueChart from "@/components/RevenueChart";
import LowStockAlert from "@/components/LowStockAlert";
import TopProducts from "@/components/TopProducts";

export default function DashboardHome() {
  const { user, token } = useAuth();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;

    let cancelled = false;
    setError("");

    const loadProducts = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products`);
        if (!res.ok) throw new Error("Failed to load products");
        const data = await res.json();
        if (!cancelled) setProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!cancelled) setError((prev) => prev || err.message);
      }
    };

    const loadOrders = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to load orders");
        const data = await res.json();
        if (!cancelled) setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!cancelled) setError((prev) => prev || err.message);
      }
    };

    loadProducts();
    loadOrders();

    return () => {
      cancelled = true;
    };
  }, [token]);

  const totalRevenue = orders.reduce((sum, o) => sum + (o.totalPrice || 0), 0);
  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const unpaidOrders = orders.filter((o) => !o.isPaid).length;
  const statusCounts = ["delivered", "shipped", "processing", "cancelled"].map(
    (status) => ({
      status,
      count: orders.filter((o) => o.status === status).length,
    }),
  );
  const recentProducts = products.slice(0, 5);

  return (
    <DashboardShell>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-xl md:text-2xl font-medium text-gray-900 mb-1">
            Good afternoon, {user?.name?.split(" ")[0] || "there"}
          </h1>
          <p className="text-sm text-gray-400">
            Here's what's happening with your store today.
          </p>
        </div>
        <Link
          href="/products/new"
          className="inline-flex items-center justify-center gap-1.5 bg-gray-900 text-white rounded-xl px-4 py-2.5 text-sm font-medium hover:bg-gray-800 hover:shadow-lg hover:shadow-gray-900/20 active:scale-[0.98] transition-all duration-150 w-fit"
        >
          + New product
        </Link>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 animate-fade-in">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 border border-gray-200 rounded-2xl overflow-hidden divide-x divide-y sm:divide-y-0 divide-gray-200 mb-6 shadow-sm shadow-gray-900/[0.02] transition-shadow duration-300 hover:shadow-md hover:shadow-gray-900/[0.03]">
        <StatCard
          label="Revenue"
          value={`$${totalRevenue.toFixed(2)}`}
          trend={orders.length ? "Live from orders" : undefined}
          trendType="up"
        />
        <StatCard label="Orders" value={orders.length} trendType="up" />
        <StatCard label="Products" value={products.length} note="in catalog" />
        <StatCard
          label="Pending"
          value={pendingOrders}
          note={pendingOrders > 0 ? "Needs review" : "All clear"}
        />
        <StatCard
          label="Unpaid"
          value={unpaidOrders}
          note={unpaidOrders > 0 ? "Needs follow-up" : "All settled"}
        />
      </div>

      <div className="grid md:grid-cols-[1.6fr_1fr] gap-4 mb-4">
        <RevenueChart orders={orders} />
        <LowStockAlert products={products} />
      </div>

      <div className="grid md:grid-cols-[1.6fr_1fr] gap-4 mb-6">
        <div className="border border-gray-200 rounded-2xl p-5 md:p-6 transition-shadow duration-300 hover:shadow-md hover:shadow-gray-900/[0.03]">
          <h3 className="text-sm font-medium text-gray-900 mb-4">
            Order status
          </h3>
          <div className="flex flex-col gap-3">
            {statusCounts.map(({ status, count }) => (
              <div
                key={status}
                className="group flex items-center justify-between text-sm py-0.5 transition-transform duration-150 hover:translate-x-0.5"
              >
                <span className="flex items-center gap-2 text-gray-500 capitalize">
                  <span
                    className={`w-1.5 h-1.5 rounded-full transition-transform duration-150 group-hover:scale-125 ${
                      status === "delivered"
                        ? "bg-emerald-500"
                        : status === "shipped"
                          ? "bg-gray-900"
                          : status === "processing"
                            ? "bg-amber-500"
                            : "bg-red-500"
                    }`}
                  />
                  {status}
                </span>
                <span className="font-medium text-gray-900">{count}</span>
              </div>
            ))}
          </div>
        </div>

        <TopProducts orders={orders} />
      </div>

      <div className="border border-gray-200 rounded-2xl p-5 md:p-6 transition-shadow duration-300 hover:shadow-md hover:shadow-gray-900/[0.03]">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-gray-900">Recent products</h3>
          <Link
            href="/products"
            className="text-xs font-medium text-gray-600 bg-gray-100 rounded-lg px-3 py-1.5 cursor-pointer hover:bg-gray-900 hover:text-white active:scale-95 transition-all duration-150"
          >
            View all
          </Link>
        </div>

        {/* Mobile: stacked cards */}
        <div className="flex flex-col divide-y divide-gray-100 sm:hidden">
          {recentProducts.map((p) => (
            <div key={p._id} className="py-3 first:pt-0 last:pb-0">
              <div className="flex items-center justify-between gap-3 mb-1">
                <span className="text-sm text-gray-900 font-medium truncate">
                  {p.name}
                </span>
                <span className="text-sm text-gray-900 shrink-0">
                  ${p.price}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-gray-500 truncate">
                  {p.category}
                </span>
                <span
                  className={`text-xs px-2.5 py-1 rounded-full shrink-0 ${
                    p.stock > 20
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {p.stock} in stock
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Tablet/desktop: table */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-400 text-xs">
                <th className="font-normal pb-3">Name</th>
                <th className="font-normal pb-3">Category</th>
                <th className="font-normal pb-3">Price</th>
                <th className="font-normal pb-3">Stock</th>
              </tr>
            </thead>
            <tbody>
              {recentProducts.map((p) => (
                <tr
                  key={p._id}
                  className="border-t border-gray-100 hover:bg-gray-50 transition-colors duration-150"
                >
                  <td className="py-3 text-gray-900">{p.name}</td>
                  <td className="py-3 text-gray-500">{p.category}</td>
                  <td className="py-3 text-gray-900">${p.price}</td>
                  <td className="py-3">
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full transition-transform duration-150 hover:scale-105 inline-block ${
                        p.stock > 20
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {p.stock} in stock
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}
