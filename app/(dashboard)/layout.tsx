import { NavGlobal } from '@/src/components/ui/nav-global';
import { Sidebar } from '@/src/components/layout/sidebar';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <NavGlobal />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-6 lg:p-8 max-w-[1440px]">{children}</main>
      </div>
    </div>
  );
}
