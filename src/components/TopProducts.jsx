// Ranks products by quantity sold, derived from order line items.
function buildRanking(orders) {
  const counts = new Map();

  orders.forEach((order) => {
    (order.items || []).forEach((item) => {
      const key = item.product?.toString?.() || item.product || item.name;
      const entry = counts.get(key) || { name: item.name, qty: 0, revenue: 0 };
      entry.qty += item.quantity;
      entry.revenue += item.price * item.quantity;
      counts.set(key, entry);
    });
  });

  return Array.from(counts.values())
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);
}

export default function TopProducts({ orders }) {
  const top = buildRanking(orders);
  const maxQty = top[0]?.qty || 1;

  return (
    <div className="border border-gray-200 rounded-2xl p-5 md:p-6 transition-shadow duration-300 hover:shadow-md hover:shadow-gray-900/[0.03]">
      <h3 className="text-sm font-medium text-gray-900 mb-4">Top-selling products</h3>

      {top.length === 0 ? (
        <p className="text-sm text-gray-400">No sales recorded yet.</p>
      ) : (
        <div className="flex flex-col gap-3.5">
          {top.map((p, i) => (
            <div
              key={p.name + i}
              className="flex items-center gap-3 group animate-fade-in"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <span className="text-xs text-gray-400 w-4 shrink-0">{i + 1}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-900 truncate pr-2 transition-transform duration-150 group-hover:translate-x-0.5">
                    {p.name}
                  </span>
                  <span className="text-xs text-gray-500 shrink-0">
                    {p.qty} sold · ${p.revenue.toFixed(2)}
                  </span>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="animate-bar-fill h-full bg-gray-900 rounded-full"
                    style={{
                      width: `${(p.qty / maxQty) * 100}%`,
                      animationDelay: `${i * 60 + 100}ms`,
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}