import { useQuery } from "@tanstack/react-query";
import { Layout } from "@/components/Layout";
import { PageHeader } from "@/components/PageHeader";
import { api } from "@shared/routes";
import { Activity, Users, FileBox, AlertOctagon } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";

export default function Admin() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  if (user?.role !== 'admin' && user?.role !== 'super_admin') {
    setLocation("/");
    return null;
  }

  const { data: overview } = useQuery({
    queryKey: [api.admin.overview.path],
    queryFn: async () => {
      const res = await fetch(api.admin.overview.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch admin overview");
      return res.json();
    }
  });

  return (
    <Layout>
      <PageHeader title="Панель администратора" />
      <div className="p-4 space-y-6">
        <h2 className="text-xl font-bold">Обзор системы</h2>
        
        <div className="grid grid-cols-2 gap-4">
          <StatCard title="Всего сделок" value={overview?.totalOrders || 0} icon={FileBox} color="text-blue-500" />
          <StatCard title="Пользователи" value={overview?.totalUsers || 0} icon={Users} color="text-indigo-500" />
          <StatCard title="Споры (акт.)" value={overview?.activeDisputes || 0} icon={AlertOctagon} color="text-destructive" />
          <StatCard title="Тикеты (откр.)" value={overview?.openTickets || 0} icon={Activity} color="text-amber-500" />
        </div>

        <div className="space-y-3 mt-8">
          <h3 className="font-semibold text-muted-foreground mb-4">Администрирование</h3>
          <AdminLink href="/disputes" title="Арбитраж споров" />
          <AdminLink href="/support" title="Управление поддержкой" />
          <AdminLink href="/orders" title="Мониторинг всех ордеров" />
        </div>
      </div>
    </Layout>
  );
}

function StatCard({ title, value, icon: Icon, color }: any) {
  return (
    <div className="glass-panel p-5 rounded-2xl border border-white/5 relative overflow-hidden">
      <Icon className={`w-12 h-12 absolute -right-2 -bottom-2 opacity-10 ${color}`} />
      <h3 className="text-3xl font-black text-foreground mb-1">{value}</h3>
      <p className="text-sm text-muted-foreground font-medium">{title}</p>
    </div>
  );
}

function AdminLink({ href, title }: { href: string, title: string }) {
  return (
    <a href={href} className="flex items-center justify-between p-4 glass-panel rounded-xl hover:bg-white/5 transition-colors border border-white/5">
      <span className="font-medium text-foreground">{title}</span>
      <ArrowRightIcon />
    </a>
  );
}

function ArrowRightIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground"><path d="m9 18 6-6-6-6"/></svg>;
}
