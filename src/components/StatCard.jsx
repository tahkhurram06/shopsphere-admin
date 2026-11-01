export default function StatCard({ label, value, trend, trendType = 'neutral', note }) {
  const trendColor =
    trendType === 'up' ? 'text-emerald-600' : trendType === 'down' ? 'text-red-600' : 'text-gray-400';

  return (
    <div className="group bg-white p-5 transition-all duration-200 hover:bg-gray-50 hover:-translate-y-0.5 relative z-0 hover:z-10">
      <p className="text-xs text-gray-400 uppercase tracking-wide mb-2">{label}</p>
      <p className="text-2xl font-medium text-gray-900 mb-1 transition-transform duration-200 group-hover:scale-[1.03] origin-left">
        {value}
      </p>
      {trend && <p className={`text-xs ${trendColor}`}>{trend}</p>}
      {note && <p className="text-xs text-gray-400">{note}</p>}
    </div>
  );
}