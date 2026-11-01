import ProductForm from '@/components/ProductForm';
import Breadcrumbs from '@/components/Breadcrumbs';

export default function NewProductPage() {
  return (
    <div>
      <Breadcrumbs items={[{ label: 'Products', href: '/products' }, { label: 'New product' }]} />
      <div className="mb-8">
        <h1 className="text-xl md:text-2xl font-medium text-gray-900 mb-1">New product</h1>
        <p className="text-sm text-gray-400">Add a product to your catalog.</p>
      </div>
      <ProductForm />
    </div>
  );
}