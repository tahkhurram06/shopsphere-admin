import DashboardShell from '@/components/DashboardShell';

export default function ProtectedLayout({ children }) {
  return <DashboardShell>{children}</DashboardShell>;
}