'use client';
import { useEffect, useState, use } from 'react';
import ProductForm from '@/components/ProductForm';
import Breadcrumbs from '@/components/Breadcrumbs';
import EmptyState from '@/components/EmptyState';

export default function EditProductPage({ params }) {
  const { id } = use(params);
  const [product, setProduct] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/products/${id}`)
      .then(async (res) => {
        if (res.status === 404) {
          setNotFound(true);
          return;
        }
        const data = await res.json();
        setProduct(data);
      })
      .catch(() => setNotFound(true));
  }, [id]);

  if (notFound) {
    return (
      <div>
        <Breadcrumbs items={[{ label: 'Products', href: '/products' }, { label: 'Not found' }]} />
        <EmptyState
          title="Product not found"
          description="This product may have been removed, or the link is incorrect."
          actionLabel="Back to products"
          actionHref="/products"
        />
      </div>
    );
  }

  if (!product) {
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
          { label: 'Products', href: '/products' },
          { label: product.name },
        ]}
      />
      <div className="mb-8">
        <h1 className="text-xl md:text-2xl font-medium text-gray-900 mb-1">Edit product</h1>
        <p className="text-sm text-gray-400">Update details for {product.name}.</p>
      </div>
      <ProductForm initialData={product} productId={id} />
    </div>
  );
}