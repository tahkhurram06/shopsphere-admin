"use client";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import Link from "next/link";
import StatusDropdown from "@/components/StatusDropdown";
import FilterDropdown from "@/components/FilterDropdown";
import EmptyState from "@/components/EmptyState";

const PAGE_SIZE = 8;
const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "pending", dot: "bg-gray-400" },
  { value: "processing", label: "processing", dot: "bg-amber-500" },
  { value: "shipped", label: "shipped", dot: "bg-gray-900" },
  { value: "delivered", label: "delivered", dot: "bg-emerald-500" },
  { value: "cancelled", label: "cancelled", dot: "bg-red-500" },
];
const PAID_OPTIONS = [
  { value: "all", label: "All payments" },
  { value: "paid", label: "Paid", dot: "bg-emerald-500" },
  { value: "unpaid", label: "Unpaid", dot: "bg-gray-400" },
];

function SortHeader({ label, field, sort, onSort, align = "left" }) {
  const active = sort.field === field;
  return (
    <th
      onClick={() => onSort(field)}
      className={`font-normal px-5 py-3 cursor-pointer select-none hover:text-gray-700 transition-colors duration-150 ${
        align === "right" ? "text-right" : "text-left"
      }`}
    >
      <span className="inline-flex items-center gap-1">
        {label}
        {active && (
          <span className="text-gray-900">
            {sort.dir === "asc" ? "↑" : "↓"}
          </span>
        )}
      </span>
    </th>
  );
}

export default function AdminOrdersPage() {
  const { token } = useAuth();
  const { toast } = useToast();
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [openDropdownId, setOpenDropdownId] = useState(null);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [paidFilter, setPaidFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sort, setSort] = useState({ field: "createdAt", dir: "desc" });
  const [page, setPage] = useState(1);

  const fetchOrders = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to load orders");
      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchOrders();
  }, [token]);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/orders/${orderId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        },
      );
      if (!res.ok) throw new Error("Failed to update order status");
      await fetchOrders();
      toast({
        message: `Order #${orderId.slice(-6)} marked ${newStatus}.`,
        type: "success",
      });
    } catch (err) {
      setError(err.message);
      toast({ message: err.message, type: "error" });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSort = (field) => {
    setPage(1);
    setSort((prev) =>
      prev.field === field
        ? { field, dir: prev.dir === "asc" ? "desc" : "asc" }
        : { field, dir: "asc" },
    );
  };

  const filtered = useMemo(() => {
    let result = orders;

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter(
        (o) =>
          o._id.toLowerCase().includes(q) ||
          o.user?.name?.toLowerCase().includes(q) ||
          o.user?.email?.toLowerCase().includes(q),
      );
    }

    if (status !== "all") {
      result = result.filter((o) => o.status === status);
    }

    if (paidFilter === "paid") {
      result = result.filter((o) => o.isPaid);
    } else if (paidFilter === "unpaid") {
      result = result.filter((o) => !o.isPaid);
    }

    if (dateFrom) {
      const from = new Date(dateFrom);
      from.setHours(0, 0, 0, 0);
      result = result.filter((o) => new Date(o.createdAt) >= from);
    }

    if (dateTo) {
      const to = new Date(dateTo);
      to.setHours(23, 59, 59, 999);
      result = result.filter((o) => new Date(o.createdAt) <= to);
    }

    const { field, dir } = sort;
    const sorted = [...result].sort((a, b) => {
      let av = a[field];
      let bv = b[field];
      if (field === "createdAt") {
        av = new Date(av).getTime();
        bv = new Date(bv).getTime();
      }
      if (field === "customer") {
        av = a.user?.name || "";
        bv = b.user?.name || "";
      }
      if (typeof av === "string") {
        return dir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      return dir === "asc" ? av - bv : bv - av;
    });

    return sorted;
  }, [orders, search, status, paidFilter, dateFrom, dateTo, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [search, status, paidFilter, dateFrom, dateTo]);

  const clearDateFilter = () => {
    setDateFrom("");
    setDateTo("");
  };

  const exportCsv = () => {
    const headers = [
      "Order ID",
      "Customer",
      "Email",
      "Date",
      "Total",
      "Paid",
      "Status",
    ];
    const rows = filtered.map((o) => [
      o._id,
      o.user?.name || "",
      o.user?.email || "",
      new Date(o.createdAt).toISOString().slice(0, 10),
      o.totalPrice.toFixed(2),
      o.isPaid ? "Yes" : "No",
      o.status,
    ]);

    const escape = (val) => `"${String(val).replace(/"/g, '""')}"`;
    const csv = [headers, ...rows]
      .map((r) => r.map(escape).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    toast({
      message: `Exported ${filtered.length} order${filtered.length !== 1 ? "s" : ""} to CSV.`,
      type: "success",
    });
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl md:text-2xl font-medium text-gray-900 mb-1">
            Manage orders
          </h1>
          <p className="text-sm text-gray-400">
            {loading
              ? "Loading..."
              : `${filtered.length} of ${orders.length} order${orders.length !== 1 ? "s" : ""}`}
          </p>
        </div>
        <button
          onClick={exportCsv}
          disabled={loading || filtered.length === 0}
          className="inline-flex items-center justify-center gap-1.5 bg-gray-100 text-gray-700 rounded-xl px-4 py-2.5 text-sm font-medium hover:bg-gray-900 hover:text-white active:scale-[0.98] transition-all duration-150 w-fit disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-gray-100 disabled:hover:text-gray-700"
        >
          Export CSV
        </button>
      </div>

      <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 mb-6">
        <input
          type="text"
          placeholder="Search by order ID, customer name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-[200px] border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none transition-all duration-150 hover:border-gray-300 focus:border-gray-900 focus:ring-4 focus:ring-gray-900/5"
        />
        <FilterDropdown
          value={status}
          onChange={setStatus}
          options={STATUS_OPTIONS}
        />
        <FilterDropdown
          value={paidFilter}
          onChange={setPaidFilter}
          options={PAID_OPTIONS}
        />
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="min-w-0 flex-1 sm:flex-none border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none transition-all duration-150 hover:border-gray-300 focus:border-gray-900 focus:ring-4 focus:ring-gray-900/5 text-gray-700"
          />
          <span className="text-gray-300 text-sm">–</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="min-w-0 flex-1 sm:flex-none border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none transition-all duration-150 hover:border-gray-300 focus:border-gray-900 focus:ring-4 focus:ring-gray-900/5 text-gray-700"
          />
          {(dateFrom || dateTo) && (
            <button
              onClick={clearDateFilter}
              className="text-xs text-gray-400 hover:text-gray-900 transition-colors duration-150 px-1"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 animate-fade-in">
          {error}
        </div>
      )}

      <div className="border border-gray-200 rounded-2xl overflow-hidden shadow-sm shadow-gray-900/[0.02] transition-shadow duration-300 hover:shadow-md hover:shadow-gray-900/[0.03]">
        {/* Mobile: stacked cards */}
        <div className="sm:hidden">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="px-5 py-3.5 border-t border-gray-100 first:border-t-0"
              >
                <div className="h-3.5 skeleton rounded-full w-32 mb-2" />
                <div className="h-3 skeleton rounded-full w-20" />
              </div>
            ))
          ) : pageItems.length === 0 ? (
            <div className="px-5 py-10">
              <EmptyState
                title={
                  orders.length === 0
                    ? "No orders yet"
                    : "No orders match your filters"
                }
                description={
                  orders.length === 0
                    ? "Orders will show up here once customers start checking out."
                    : "Try adjusting your search, status or date range."
                }
              />
            </div>
          ) : (
            pageItems.map((order, i) => (
              <div
                key={order._id}
                style={{ animationDelay: `${Math.min(i, 8) * 30}ms` }}
                className={`animate-fade-in px-5 py-3.5 border-t border-gray-100 first:border-t-0 relative ${
                  openDropdownId === order._id ? "z-10" : "z-0"
                }`}
              >
                <div className="flex items-center justify-between gap-3 mb-1">
                  <span className="text-sm text-gray-900 font-medium">
                    #{order._id.slice(-6)}
                  </span>
                  <span className="text-sm text-gray-900 shrink-0">
                    ${order.totalPrice.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <span className="text-xs text-gray-500 truncate">
                    {order.user?.name || "—"}
                  </span>
                  <span
                    className={`text-xs px-2.5 py-1 rounded-full shrink-0 ${
                      order.isPaid
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {order.isPaid ? "Paid" : "Unpaid"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <StatusDropdown
                    value={order.status}
                    onChange={(s) => handleStatusChange(order._id, s)}
                    disabled={updatingId === order._id}
                    onOpenChange={(isOpen) =>
                      setOpenDropdownId(isOpen ? order._id : null)
                    }
                  />
                  <Link
                    href={`/orders/${order._id}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-900 hover:text-white rounded-lg px-3 py-1.5 transition-all duration-150 active:scale-95"
                  >
                    View details
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Tablet/desktop: table */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-400 text-xs border-b border-gray-200">
                <SortHeader
                  label="Order"
                  field="createdAt"
                  sort={sort}
                  onSort={handleSort}
                />
                <SortHeader
                  label="Customer"
                  field="customer"
                  sort={sort}
                  onSort={handleSort}
                />
                <SortHeader
                  label="Total"
                  field="totalPrice"
                  sort={sort}
                  onSort={handleSort}
                />
                <th className="font-normal px-5 py-3">Paid</th>
                <th className="font-normal px-5 py-3">Status</th>
                <th className="font-normal px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="border-t border-gray-100">
                    {Array.from({ length: 6 }).map((_, j) => (
                      <td key={j} className="px-5 py-3.5">
                        <div className="h-3.5 skeleton rounded-full w-20" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : pageItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10">
                    <EmptyState
                      title={
                        orders.length === 0
                          ? "No orders yet"
                          : "No orders match your filters"
                      }
                      description={
                        orders.length === 0
                          ? "Orders will show up here once customers start checking out."
                          : "Try adjusting your search, status or date range."
                      }
                    />
                  </td>
                </tr>
              ) : (
                pageItems.map((order, i) => (
                  <tr
                    key={order._id}
                    style={{ animationDelay: `${Math.min(i, 8) * 30}ms` }}
                    className={`animate-fade-in border-t border-gray-100 hover:bg-gray-50 transition-colors duration-150 relative ${
                      openDropdownId === order._id ? "z-10" : "z-0"
                    }`}
                  >
                    <td className="px-5 py-3.5 text-gray-900 font-medium">
                      #{order._id.slice(-6)}
                    </td>
                    <td className="px-5 py-3.5 text-gray-500">
                      {order.user?.name || "—"}
                    </td>
                    <td className="px-5 py-3.5 text-gray-900">
                      ${order.totalPrice.toFixed(2)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full transition-transform duration-150 hover:scale-105 inline-block ${
                          order.isPaid
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {order.isPaid ? "Paid" : "Unpaid"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusDropdown
                        value={order.status}
                        onChange={(s) => handleStatusChange(order._id, s)}
                        disabled={updatingId === order._id}
                        onOpenChange={(isOpen) =>
                          setOpenDropdownId(isOpen ? order._id : null)
                        }
                      />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/orders/${order._id}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-900 hover:text-white rounded-lg px-3 py-1.5 transition-all duration-150 active:scale-95"
                      >
                        View details
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && filtered.length > PAGE_SIZE && (
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-gray-100">
            <p className="text-xs text-gray-400">
              Page {page} of {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150"
              >
                Previous
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}