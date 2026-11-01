"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import EmptyState from "@/components/EmptyState";

export default function CustomersPage() {
  const { token } = useAuth();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    const fetchUsers = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/auth/users`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        if (!res.ok) throw new Error("Failed to load customers");
        const data = await res.json();
        setUsers(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, [token]);

  const customers = users.filter((u) => u.role === "customer");

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-xl md:text-2xl font-medium text-gray-900 mb-1">
          Customers
        </h1>
        <p className="text-sm text-gray-400">
          {loading
            ? "Loading..."
            : `${customers.length} customer${customers.length !== 1 ? "s" : ""}`}
        </p>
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
            Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="px-5 py-3.5 border-t border-gray-100 first:border-t-0"
              >
                <div className="h-3.5 skeleton rounded-full w-28 mb-2" />
                <div className="h-3 skeleton rounded-full w-36" />
              </div>
            ))
          ) : customers.length === 0 ? (
            <div className="px-5 py-10">
              <EmptyState
                title="No customers yet"
                description="Customers will show up here once people register on your storefront."
              />
            </div>
          ) : (
            customers.map((u, i) => (
              <Link
                key={u._id}
                href={`/customers/${u._id}`}
                style={{ animationDelay: `${Math.min(i, 8) * 30}ms` }}
                className="animate-fade-in flex items-center justify-between gap-3 px-5 py-3.5 border-t border-gray-100 first:border-t-0 hover:bg-gray-50 transition-colors duration-150"
              >
                <div className="min-w-0">
                  <p className="text-sm text-gray-900 font-medium truncate">
                    {u.name}
                  </p>
                  <p className="text-xs text-gray-500 truncate">{u.email}</p>
                </div>
                <span className="text-xs text-gray-400 shrink-0">
                  {new Date(u.createdAt).toLocaleDateString()}
                </span>
              </Link>
            ))
          )}
        </div>

        {/* Tablet/desktop: table */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-400 text-xs border-b border-gray-200">
                <th className="font-normal px-5 py-3">Name</th>
                <th className="font-normal px-5 py-3">Email</th>
                <th className="font-normal px-5 py-3">Joined</th>
                <th className="font-normal px-5 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-t border-gray-100">
                    {Array.from({ length: 4 }).map((_, j) => (
                      <td key={j} className="px-5 py-3.5">
                        <div className="h-3.5 skeleton rounded-full w-24" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-10">
                    <EmptyState
                      title="No customers yet"
                      description="Customers will show up here once people register on your storefront."
                    />
                  </td>
                </tr>
              ) : (
                customers.map((u, i) => (
                  <tr
                    key={u._id}
                    style={{ animationDelay: `${Math.min(i, 8) * 30}ms` }}
                    className="animate-fade-in border-t border-gray-100 hover:bg-gray-50 transition-colors duration-150"
                  >
                    <td className="px-5 py-3.5 text-gray-900 font-medium">
                      <Link
                        href={`/customers/${u._id}`}
                        className="hover:text-gray-600 transition-colors duration-150"
                      >
                        {u.name}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 text-gray-500">{u.email}</td>
                    <td className="px-5 py-3.5 text-gray-500">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/customers/${u._id}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-900 hover:text-white rounded-lg px-3 py-1.5 transition-all duration-150 active:scale-95"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
