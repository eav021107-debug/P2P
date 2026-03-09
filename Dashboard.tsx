import { Link, useLocation } from "wouter";
import { Plus, Wallet, CornerRightUp, History, HelpCircle, Bell, Search } from "lucide-react";
import { Layout } from "@/components/Layout";
import { useAuth } from "@/hooks/use-auth";
import { useOrders } from "@/hooks/use-orders";
import { useNotifications } from "@/hooks/use-notifications";
import { useState } from "react";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Dashboard() {
  const { user, isLoading: userLoading } = useAuth();
  const { data: orders, isLoading } = useOrders();
  const { data: notifications } = useNotifications();

  // Search state for filtering orders on the dashboard
  const [search, setSearch] = useState("");

  if (userLoading) {
    return <div className="p-4">Загрузка...</div>;
  }

  if (!user) {
    return <div className="p-4">Ошибка загрузки профиля</div>;
  }

  const activeOrders = orders?.filter(o => !['COMPLETED', 'CANCELLED', 'REFUNDED'].includes(o.status)) || [];

  // Apply search filter on active orders if a query is provided
  const visibleOrders = activeOrders.filter(o => {
    if (!search) return true;
    return (
      o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      o.title.toLowerCase().includes(search.toLowerCase())
    );
  });

  // Count unread notifications to show a dot on the bell icon
  const unreadCount = notifications?.filter(n => !n.isRead).length || 0;

  return (
    <Layout>
      <div className="p-4 space-y-6">
        {/* Header Profile Section */}
        <div className="flex items-center justify-between pt-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Привет, <span className="premium-gradient-text">{user.username}</span>
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Рейтинг: {user.ratingAvg > 0 ? (user.ratingAvg / 10).toFixed(1) : "Нет"} • Сделок: {user.completedDeals}
            </p>
          </div>
          {/* Notification and Profile icons */}
          <div className="flex items-center gap-3">
            <Link href="/notifications" className="relative w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors">
              <Bell className="w-5 h-5 text-muted-foreground" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75 animate-ping"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-destructive"></span>
                </span>
              )}
            </Link>
            <Link href="/profile" className="w-10 h-10 rounded-full bg-secondary border border-white/5 flex items-center justify-center hover:bg-white/10 transition-colors">
              <UserIcon username={user.username || '?'} />
            </Link>
          </div>
        </div>

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-2 gap-3">
          <Link href="/orders/new" className="glass-panel p-5 rounded-2xl flex flex-col items-center justify-center gap-3 hover:bg-white/5 transition-all group">
            <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Plus className="text-primary w-6 h-6" />
            </div>
            <span className="font-semibold">Новая сделка</span>
          </Link>
          <Link href="/orders" className="glass-panel p-5 rounded-2xl flex flex-col items-center justify-center gap-3 hover:bg-white/5 transition-all group relative">
            {activeOrders.length > 0 && (
              <span className="absolute top-3 right-3 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
              </span>
            )}
            <div className="w-12 h-12 rounded-full bg-indigo-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Wallet className="text-indigo-400 w-6 h-6" />
            </div>
            <span className="font-semibold">Мои сделки</span>
          </Link>
        </div>

        {/* Search Orders on Dashboard */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по номеру или названию..."
            className="pl-10 h-10 bg-secondary/50 border-white/5 rounded-xl mt-4"
          />
        </div>

        {/* Recent Orders */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-foreground">Активные ордера</h2>
            <Link href="/orders" className="text-sm text-primary flex items-center gap-1 hover:underline">
              Все <CornerRightUp className="w-4 h-4" />
            </Link>
          </div>
          
          <div className="space-y-3">
            {isLoading ? (
              <div className="h-24 glass-panel rounded-2xl animate-pulse"></div>
            ) : activeOrders.length === 0 ? (
              <div className="glass-panel rounded-2xl p-8 text-center border-dashed border-white/10">
                <History className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-50" />
                <p className="text-muted-foreground">Пока сделок нет.<br/>Создайте первую.</p>
              </div>
            ) : (
              visibleOrders.slice(0, 3).map(order => (
                <Link key={order.id} href={`/orders/${order.id}`}>
                  <div className="glass-panel p-4 rounded-2xl hover:bg-white/5 transition-all cursor-pointer">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-foreground">#{order.orderNumber}</span>
                        {/* Copy order number button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            navigator.clipboard.writeText(order.orderNumber);
                          }}
                          className="text-muted-foreground hover:text-foreground text-xs"
                          title="Скопировать номер заказа"
                        >
                          копировать
                        </button>
                      </div>
                      <StatusBadge status={order.status} />
                    </div>
                    <h3 className="font-semibold text-lg truncate mb-1">{order.title}</h3>
                    <div className="text-xl font-bold text-primary">${(order.amount / 100).toFixed(2)}</div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Support Banner */}
        <div className="mt-8 rounded-2xl bg-gradient-to-r from-secondary to-background border border-white/5 p-5 flex items-center justify-between">
          <div>
            <h3 className="font-semibold mb-1">Нужна помощь?</h3>
            <p className="text-sm text-muted-foreground">Служба поддержки 24/7</p>
          </div>
          <Link href="/support">
            <Button variant="outline" className="rounded-xl border-white/10 bg-white/5 hover:bg-white/10">
              <HelpCircle className="w-4 h-4 mr-2" />
              Поддержка
            </Button>
          </Link>
        </div>
      </div>
    </Layout>
  );
}

function UserIcon({ username }: { username: string }) {
  return <span className="font-bold text-lg text-muted-foreground">{username.charAt(0).toUpperCase()}</span>;
}
