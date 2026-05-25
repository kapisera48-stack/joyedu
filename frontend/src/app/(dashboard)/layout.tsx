import { Navbar } from '@/components/layout/navbar';
import { DashboardSidebar } from '@/components/layout/dashboard-sidebar';
import { RoleGuard } from '@/components/common/role-guard';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex flex-1">
        <DashboardSidebar />
        <RoleGuard>
          <main className="flex-1 p-6 lg:p-8 overflow-auto">{children}</main>
        </RoleGuard>
      </div>
    </div>
  );
}
