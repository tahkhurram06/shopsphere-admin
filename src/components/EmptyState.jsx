import Link from 'next/link';

/**
 * Reusable in-page empty/error/not-found panel matching the dashboard's card style.
 */
export default function EmptyState({ title, description, actionLabel, actionHref }) {
  return (
    <div className="border border-gray-200 rounded-2xl p-10 flex flex-col items-center justify-center text-center animate-fade-in">
      <h3 className="text-base font-medium text-gray-900 mb-1.5">{title}</h3>
      {description && (
        <p className="text-sm text-gray-400 mb-6 max-w-xs">{description}</p>
      )}
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="inline-flex items-center justify-center gap-1.5 bg-gray-900 text-white rounded-xl px-4 py-2.5 text-sm font-medium hover:bg-gray-800 hover:shadow-lg hover:shadow-gray-900/20 active:scale-[0.98] transition-all duration-150"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}