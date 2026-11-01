'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import BottomNav from './BottomNav';

export default function DashboardShell({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) {
      router.push('/login');
    }
  }, [loading, user]);

  const ready = !loading && user && user.role === 'admin';

  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar />
      <div className="flex-1 min-w-0">
        <TopBar />
        <main className="px-5 md:px-8 py-6 md:py-8 pb-24 md:pb-8 max-w-6xl mx-auto">
          {ready ? (
            <div className="animate-fade-in-up">{children}</div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-3 py-20 text-gray-400 text-sm">
              <span className="w-5 h-5 border-2 border-gray-200 border-t-gray-900 rounded-full animate-spin" />
              Loading...
            </div>
          )}
        </main>
        <BottomNav />
      </div>
    </div>
  );
}