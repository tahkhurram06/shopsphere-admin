'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

const fieldClass =
  'border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm outline-none transition-all duration-150 hover:border-gray-300 focus:border-gray-900 focus:ring-4 focus:ring-gray-900/5';
const labelClass = 'text-xs font-medium text-gray-500';

function ImagePreview({ url }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="w-20 h-20 rounded-xl border border-gray-200 bg-gray-50 flex items-center justify-center text-center px-1.5">
        <span className="text-[10px] text-gray-400 leading-tight">Couldn't load image</span>
      </div>
    );
  }

  return (
    <img
      src={url}
      alt=""
      onError={() => setFailed(true)}
      className="w-20 h-20 rounded-xl border border-gray-200 object-cover animate-fade-in"
    />
  );
}

export default function ProductForm({ initialData, productId }) {
  const { token } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [form, setForm] = useState({
    name: initialData?.name || '',
    description: initialData?.description || '',
    brand: initialData?.brand || '',
    category: initialData?.category || '',
    price: initialData?.price || '',
    discountPercentage: initialData?.discountPercentage || 0,
    stock: initialData?.stock || '',
    images: initialData?.images?.join(', ') || '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const payload = {
      ...form,
      price: Number(form.price),
      discountPercentage: Number(form.discountPercentage),
      stock: Number(form.stock),
      images: form.images
        .split(',')
        .map((url) => url.trim())
        .filter(Boolean),
    };

    try {
      const url = productId
        ? `${process.env.NEXT_PUBLIC_API_URL}/products/${productId}`
        : `${process.env.NEXT_PUBLIC_API_URL}/products`;
      const method = productId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Save failed');

      toast({
        message: productId ? 'Product updated.' : 'Product created.',
        type: 'success',
      });
      router.push('/products');
    } catch (err) {
      setError(err.message);
      toast({ message: err.message, type: 'error' });
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-5 max-w-2xl bg-white border border-gray-200 rounded-2xl p-6 shadow-sm shadow-gray-900/[0.02] transition-shadow duration-300 hover:shadow-md hover:shadow-gray-900/[0.04]"
    >
      {error && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-3.5 py-2.5 animate-fade-in">
          {error}
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label className={labelClass}>Name</label>
          <input
            name="name"
            placeholder="Product name"
            value={form.name}
            onChange={handleChange}
            className={fieldClass}
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className={labelClass}>Brand</label>
          <input
            name="brand"
            placeholder="Brand"
            value={form.brand}
            onChange={handleChange}
            className={fieldClass}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className={labelClass}>Description</label>
        <textarea
          name="description"
          placeholder="What makes this product great?"
          value={form.description}
          onChange={handleChange}
          rows={4}
          className={`${fieldClass} resize-none`}
          required
        />
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="flex flex-col gap-1.5">
          <label className={labelClass}>Category</label>
          <input
            name="category"
            placeholder="Category"
            value={form.category}
            onChange={handleChange}
            className={fieldClass}
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className={labelClass}>Price ($)</label>
          <input
            name="price"
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            value={form.price}
            onChange={handleChange}
            className={fieldClass}
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className={labelClass}>Discount %</label>
          <input
            name="discountPercentage"
            type="number"
            min="0"
            max="100"
            placeholder="0"
            value={form.discountPercentage}
            onChange={handleChange}
            className={fieldClass}
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label className={labelClass}>Stock</label>
          <input
            name="stock"
            type="number"
            min="0"
            placeholder="0"
            value={form.stock}
            onChange={handleChange}
            className={fieldClass}
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className={labelClass}>Image URLs</label>
          <input
            name="images"
            placeholder="https://..., https://..."
            value={form.images}
            onChange={handleChange}
            className={fieldClass}
          />
        </div>
      </div>

      {form.images.trim() && (
        <div className="flex flex-col gap-1.5">
          <label className={labelClass}>Preview</label>
          <div className="flex flex-wrap gap-3">
            {form.images
              .split(',')
              .map((url) => url.trim())
              .filter(Boolean)
              .map((url, i) => (
                <ImagePreview key={url + i} url={url} />
              ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="bg-gray-900 text-white rounded-xl px-5 py-2.5 text-sm font-medium transition-all duration-150 hover:bg-gray-800 hover:shadow-lg hover:shadow-gray-900/20 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none flex items-center gap-2"
        >
          {submitting && (
            <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          )}
          {submitting ? 'Saving...' : productId ? 'Update product' : 'Create product'}
        </button>
        <button
          type="button"
          onClick={() => router.push('/products')}
          className="text-sm text-gray-500 hover:text-gray-900 active:scale-[0.98] transition-all duration-150 px-4 py-2.5"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}