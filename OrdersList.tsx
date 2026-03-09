import { useState } from "react";
import { Link } from "wouter";
import { Layout } from "@/components/Layout";
import { useOrders } from "@/hooks/use-orders";
import { useDisputes } from "@/hooks/use-disputes";
import { StatusBadge } from "@/components/StatusBadge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, FolderOpen } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function OrdersList() {
  const { data: orders, isLoading } = useOrders();
  const { data: disputes, isLoading: isLoadingDisputes } = useDisputes();
  const [filter, setFilter] = useState("active");
  const [search, setSearch] = useState("");

  const filteredOrders = orders?.filter(o => {
    const matchesSearch = o.orderNumber.toLowerCase().includes(search.toLowerCase()) || 
                          o.title.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    
    if (filter === "active") {
      return !['COMPLETED', 'CANCELLED', 'REFUNDED'].includes(o.status);
    }
    return ['COMPLETED', 'CANCELLED', 'REFUNDED'].includes(o.status);
  }) || [];

  // Prepare filtered disputes list when the disputes tab is selected
  const filteredDisputes = disputes?.filter(d => {
    // If search provided, filter by orderId or reason text
    if (search) {
      const orderStr = String(d.orderId).toLowerCase();
      const reason = d.reason.toLowerCase();
      if (!orderStr.includes(search.toLowerCase()) && !reason.includes(search.toLowerCase())) {
        return false;
      }
    }
    return true;
  }) || [];

  return (
    <Layout>
      <div className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b border-white/5 pt-4 pb-2 px-4 space-y-4">
        <h1 className="text-2xl font-bold tracking-tight">Мои сделки</h1>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по номеру или названию..." 
            className="pl-10 h-10 bg-secondary/50 border-white/5 rounded-xl"
          />
        </div>

        <Tabs value={filter} onValueChange={setFilter} className="w-full">
          <TabsList className="w-full grid grid-cols-3 bg-secondary/50 p-1 rounded-xl">
            <TabsTrigger value="active" className="rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-sm">Активные</TabsTrigger>
            <TabsTrigger value="completed" className="rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-sm">Завершенные</TabsTrigger>
            <TabsTrigger value="disputes" className="rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-sm">Споры</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="p-4 space-y-3">
        {filter !== 'disputes' && isLoading ? (
          [...Array(3)].map((_, i) => (
            <div key={i} className="h-28 glass-panel rounded-2xl animate-pulse"></div>
          ))
        ) : filter !== 'disputes' && filteredOrders.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground flex flex-col items-center">
            <FolderOpen className="w-12 h-12 mb-3 opacity-20" />
            <p>Нет сделок в этой категории</p>
          </div>
        ) : filter === 'disputes' && isLoadingDisputes ? (
          [...Array(3)].map((_, i) => (
            <div key={i} className="h-28 glass-panel rounded-2xl animate-pulse"></div>
          ))
        ) : filter === 'disputes' && filteredDisputes.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground flex flex-col items-center">
            <FolderOpen className="w-12 h-12 mb-3 opacity-20" />
            <p>Споров нет. Все сделки идут гладко.</p>
          </div>
        ) : filter === 'disputes' ? (
          filteredDisputes.map(dispute => (
            <Link key={dispute.id} href={`/disputes/${dispute.id}`}>
              <div className="glass-panel p-4 rounded-2xl hover:bg-white/5 transition-all cursor-pointer border border-white/5">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-sm font-medium text-muted-foreground">Ордер #{dispute.orderId}</span>
                  <StatusBadge status={dispute.status === 'OPEN' ? 'OPEN' : 'COMPLETED'} />
                </div>
                <h3 className="font-semibold text-foreground mb-2 line-clamp-1">{dispute.reason}</h3>
                <div className="flex justify-between items-center text-sm text-primary">
                  <span>Перейти в арбитраж</span>
                  <span>→</span>
                </div>
              </div>
            </Link>
          ))
        ) : (
          filteredOrders.map(order => (
            <Link key={order.id} href={`/orders/${order.id}`}>
              <div className="glass-panel p-4 rounded-2xl hover:bg-white/5 transition-all cursor-pointer border border-white/5">
                <div className="flex justify-between items-start mb-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-muted-foreground">#{order.orderNumber}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          navigator.clipboard.writeText(order.orderNumber);
                        }}
                        className="text-muted-foreground hover:text-foreground text-[10px]"
                        title="Скопировать номер заказа"
                      >
                        копировать
                      </button>
                    </div>
                    <h3 className="font-semibold text-base leading-tight truncate pr-4">{order.title}</h3>
                  </div>
                  <StatusBadge status={order.status} />
                </div>
                <div className="flex justify-between items-end mt-4">
                  <div className="text-sm text-muted-foreground">
                    {order.buyerUserId ? 'С покупателем' : 'Ожидает покупателя'}
                  </div>
                  <div className="text-lg font-bold text-foreground">
                    ${(order.amount / 100).toFixed(2)}
                  </div>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </Layout>
  );
}
