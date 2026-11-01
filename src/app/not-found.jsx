import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-white px-4">
      <div className="text-center animate-fade-in-up">
        <p className="text-sm font-medium text-gray-400 mb-2">404</p>
        <h1 className="text-xl md:text-2xl font-medium text-gray-900 mb-2">
          Page not found
        </h1>
        <p className="text-sm text-gray-400 mb-8 max-w-xs mx-auto">
          The page you're looking for doesn't exist or may have been moved.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-1.5 bg-gray-900 text-white rounded-xl px-4 py-2.5 text-sm font-medium hover:bg-gray-800 hover:shadow-lg hover:shadow-gray-900/20 active:scale-[0.98] transition-all duration-150"
        >
          Back to dashboard
        </Link>
      </div>
    </main>
  );
}