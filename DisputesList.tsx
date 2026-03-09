import { Link } from "wouter";
import { Layout } from "@/components/Layout";
import { PageHeader } from "@/components/PageHeader";
import { useDisputes } from "@/hooks/use-disputes";
import { Scale, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function DisputesList() {
  const { data: disputes, isLoading } = useDisputes();

  return (
    <Layout>
      <PageHeader title="Споры" />
      <div className="p-4 space-y-3">
        {isLoading ? (
          [...Array(3)].map((_, i) => <div key={i} className="h-24 glass-panel rounded-2xl animate-pulse"></div>)
        ) : disputes?.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground flex flex-col items-center">
            <Scale className="w-12 h-12 mb-3 opacity-20" />
            <p>Споров нет. Все сделки идут гладко.</p>
          </div>
        ) : (
          disputes?.map(dispute => (
            <Link key={dispute.id} href={`/disputes/${dispute.id}`}>
              <div className="glass-panel p-4 rounded-2xl hover:bg-white/5 transition-all cursor-pointer border border-white/5">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-sm font-medium text-muted-foreground">Ордер #{dispute.orderId}</span>
                  <Badge variant="outline" className={dispute.status === 'OPEN' ? 'text-destructive border-destructive/30' : 'text-emerald-400 border-emerald-400/30'}>
                    {dispute.status === 'OPEN' ? 'Открыт' : 'Решен'}
                  </Badge>
                </div>
                <h3 className="font-semibold text-foreground mb-2 line-clamp-1">{dispute.reason}</h3>
                <div className="flex justify-between items-center text-sm text-primary">
                  <span>Перейти в арбитраж</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </Layout>
  );
}
