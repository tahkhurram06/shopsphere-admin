"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import ConfirmDialog from "@/components/ConfirmDialog";
import FilterDropdown from "@/components/FilterDropdown";
import EmptyState from "@/components/EmptyState";

const PAGE_SIZE = 8;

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
          <span className="text-gray-900">{sort.dir === "asc" ? "↑" : "↓"}</span>
        )}
      </span>
    </th>
  );
}

export default function AdminProductsPage() {
  const { token } = useAuth();
  const { toast } = useToast();
  const [products, setProducts] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null); // product being confirmed for deletion

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState({ field: 'createdAt', dir: 'desc' });
  const [page, setPage] = useState(1);

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products`);
      if (!res.ok) throw new Error('Failed to load products');
      const data = await res.json();
      setProducts(Array.isArray(data) ? data : []);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.category).filter(Boolean));
    return ['all', ...Array.from(set)];
  }, [products]);

  const handleSort = (field) => {
    setPage(1);
    setSort((prev) =>
      prev.field === field
        ? { field, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { field, dir: 'asc' }
    );
  };

  const filtered = useMemo(() => {
    let result = products;

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.brand?.toLowerCase().includes(q)
      );
    }

    if (category !== 'all') {
      result = result.filter((p) => p.category === category);
    }

    const { field, dir } = sort;
    const sorted = [...result].sort((a, b) => {
      let av = a[field];
      let bv = b[field];
      if (field === 'createdAt') {
        av = new Date(av).getTime();
        bv = new Date(bv).getTime();
      }
      if (typeof av === 'string') {
        return dir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      return dir === 'asc' ? av - bv : bv - av;
    });

    return sorted;
  }, [products, search, category, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [search, category]);

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    const { _id, name } = pendingDelete;
    setDeletingId(_id);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/products/${_id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to delete product');
      await fetchProducts();
      toast({ message: `"${name}" was deleted.`, type: 'success' });
    } catch (err) {
      setError(err.message);
      toast({ message: err.message, type: 'error' });
    } finally {
      setDeletingId(null);
      setPendingDelete(null);
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-xl md:text-2xl font-medium text-gray-900 mb-1">
            Manage products
          </h1>
          <p className="text-sm text-gray-400">
            {loading
              ? 'Loading...'
              : `${filtered.length} of ${products.length} product${products.length !== 1 ? "s" : ""}`}
          </p>
        </div>
        <Link
          href="/products/new"
          className="inline-flex items-center justify-center gap-1.5 bg-gray-900 text-white rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-150 hover:bg-gray-800 hover:shadow-lg hover:shadow-gray-900/20 active:scale-[0.98] w-fit"
        >
          + New product
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          type="text"
          placeholder="Search by name or brand..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none transition-all duration-150 hover:border-gray-300 focus:border-gray-900 focus:ring-4 focus:ring-gray-900/5"
        />
        <FilterDropdown
          value={category}
          onChange={setCategory}
          options={categories.map((c) => ({
            value: c,
            label: c === 'all' ? 'All categories' : c,
          }))}
        />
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
              <div key={i} className="px-5 py-3.5 border-t border-gray-100 first:border-t-0">
                <div className="h-3.5 skeleton rounded-full w-32 mb-2" />
                <div className="h-3 skeleton rounded-full w-20" />
              </div>
            ))
          ) : pageItems.length === 0 ? (
            <div className="px-5 py-10">
              <EmptyState
                title={products.length === 0 ? 'No products yet' : 'No products match your search'}
                description={
                  products.length === 0
                    ? 'Create your first product to start building your catalog.'
                    : 'Try adjusting your search or category filter.'
                }
                actionLabel={products.length === 0 ? '+ New product' : undefined}
                actionHref={products.length === 0 ? '/products/new' : undefined}
              />
            </div>
          ) : (
            pageItems.map((p, i) => (
              <div
                key={p._id}
                style={{ animationDelay: `${Math.min(i, 8) * 30}ms` }}
                className={`animate-fade-in px-5 py-3.5 border-t border-gray-100 first:border-t-0 transition-colors duration-150 ${
                  deletingId === p._id ? 'opacity-40' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-3 mb-1">
                  <span className="text-sm text-gray-900 font-medium truncate">{p.name}</span>
                  <span className="text-sm text-gray-900 shrink-0">${p.price}</span>
                </div>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <span className="text-xs text-gray-500 capitalize truncate">{p.category}</span>
                  <span
                    className={`text-xs px-2.5 py-1 rounded-full shrink-0 ${
                      p.stock > 20
                        ? "bg-emerald-50 text-emerald-700"
                        : p.stock > 0
                        ? "bg-amber-50 text-amber-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {p.stock > 0 ? `${p.stock} in stock` : "Out of stock"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/products/${p._id}/edit`}
                    className="text-xs font-medium text-gray-600 bg-gray-100 rounded-lg px-2.5 py-1.5 cursor-pointer hover:bg-gray-900 hover:text-white active:scale-95 transition-all duration-150"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => setPendingDelete(p)}
                    disabled={deletingId === p._id}
                    className="text-xs font-medium text-red-600 bg-red-50 rounded-lg px-2.5 py-1.5 cursor-pointer hover:bg-red-600 hover:text-white active:scale-95 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
                  >
                    {deletingId === p._id ? 'Deleting...' : 'Delete'}
                  </button>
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
                <SortHeader label="Name" field="name" sort={sort} onSort={handleSort} />
                <SortHeader label="Category" field="category" sort={sort} onSort={handleSort} />
                <SortHeader label="Price" field="price" sort={sort} onSort={handleSort} />
                <SortHeader label="Stock" field="stock" sort={sort} onSort={handleSort} />
                <th className="font-normal px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-t border-gray-100">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <td key={j} className="px-5 py-3.5">
                        <div className="h-3.5 skeleton rounded-full w-20" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : pageItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10">
                    <EmptyState
                      title={products.length === 0 ? 'No products yet' : 'No products match your search'}
                      description={
                        products.length === 0
                          ? 'Create your first product to start building your catalog.'
                          : 'Try adjusting your search or category filter.'
                      }
                      actionLabel={products.length === 0 ? '+ New product' : undefined}
                      actionHref={products.length === 0 ? '/products/new' : undefined}
                    />
                  </td>
                </tr>
              ) : (
                pageItems.map((p, i) => (
                  <tr
                    key={p._id}
                    style={{ animationDelay: `${Math.min(i, 8) * 30}ms` }}
                    className={`animate-fade-in border-t border-gray-100 transition-colors duration-150 hover:bg-gray-50 ${
                      deletingId === p._id ? 'opacity-40' : ''
                    }`}
                  >
                    <td className="px-5 py-3.5 text-gray-900 font-medium">{p.name}</td>
                    <td className="px-5 py-3.5 text-gray-500 capitalize">{p.category}</td>
                    <td className="px-5 py-3.5 text-gray-900">${p.price}</td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full transition-transform duration-150 hover:scale-105 inline-block ${
                          p.stock > 20
                            ? "bg-emerald-50 text-emerald-700"
                            : p.stock > 0
                            ? "bg-amber-50 text-amber-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {p.stock > 0 ? `${p.stock} in stock` : "Out of stock"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/products/${p._id}/edit`}
                          className="text-xs font-medium text-gray-600 bg-gray-100 rounded-lg px-2.5 py-1.5 cursor-pointer hover:bg-gray-900 hover:text-white active:scale-95 transition-all duration-150"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => setPendingDelete(p)}
                          disabled={deletingId === p._id}
                          className="text-xs font-medium text-red-600 bg-red-50 rounded-lg px-2.5 py-1.5 cursor-pointer hover:bg-red-600 hover:text-white active:scale-95 transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
                        >
                          {deletingId === p._id ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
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

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete this product?"
        description={
          pendingDelete
            ? `"${pendingDelete.name}" will be permanently removed from your catalog. This can't be undone.`
            : ''
        }
        confirmLabel="Delete"
        danger
        loading={deletingId === pendingDelete?._id}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}