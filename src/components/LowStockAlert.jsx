import Link from 'next/link';

const THRESHOLD = 5;

export default function LowStockAlert({ products }) {
  const lowStock = products
    .filter((p) => p.stock <= THRESHOLD)
    .sort((a, b) => a.stock - b.stock);

  return (
    <div className="border border-gray-200 rounded-2xl p-5 md:p-6 transition-shadow duration-300 hover:shadow-md hover:shadow-gray-900/[0.03]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-gray-900">Low stock</h3>
        {lowStock.length > 0 && (
          <span className="text-xs px-2 py-0.5 rounded-full bg-red-50 text-red-700">
            {lowStock.length} item{lowStock.length !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      {lowStock.length === 0 ? (
        <p className="text-sm text-gray-400">All products are well stocked.</p>
      ) : (
        <div className="flex flex-col divide-y divide-gray-100">
          {lowStock.slice(0, 6).map((p) => (
            <Link
              key={p._id}
              href={`/products/${p._id}/edit`}
              className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0 group"
            >
              <span className="text-sm text-gray-700 truncate pr-3 group-hover:text-gray-900 transition-colors duration-150">
                {p.name}
              </span>
              <span
                className={`text-xs px-2.5 py-1 rounded-full shrink-0 ${
                  p.stock === 0
                    ? 'bg-red-50 text-red-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                {p.stock === 0 ? 'Out of stock' : `${p.stock} left`}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}