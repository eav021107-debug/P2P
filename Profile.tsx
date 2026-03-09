import { Layout } from "@/components/Layout";
import { PageHeader } from "@/components/PageHeader";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Star, Package } from "lucide-react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";

export default function Profile() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <Layout>
      <PageHeader title="Профиль" />
      
      <div className="p-4 space-y-6">
        {/* User Card */}
        <div className="glass-panel p-6 rounded-3xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4">
            <BadgeLevel deals={user.completedDeals!} />
          </div>
          
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-primary to-indigo-500 flex items-center justify-center text-3xl font-bold text-white shadow-lg mb-4">
            {user.username?.charAt(0).toUpperCase()}
          </div>
          
          <h2 className="text-2xl font-bold text-foreground">@{user.username}</h2>
          <p className="text-muted-foreground text-sm mt-1">
            В системе с {format(new Date(user.createdAt!), 'MMM yyyy', { locale: ru })}
          </p>

          <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-white/5">
            <div className="text-center">
              <div className="text-2xl font-bold text-foreground flex items-center justify-center gap-1">
                {user.ratingAvg! > 0 ? (user.ratingAvg! / 10).toFixed(1) : "—"}
                <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              </div>
              <div className="text-xs text-muted-foreground mt-1">Рейтинг</div>
            </div>
            <div className="text-center border-l border-white/5">
              <div className="text-2xl font-bold text-foreground">{user.completedDeals}</div>
              <div className="text-xs text-muted-foreground mt-1">Сделок</div>
            </div>
            <div className="text-center border-l border-white/5">
              <div className="text-2xl font-bold text-foreground">{user.reviewsCount}</div>
              <div className="text-xs text-muted-foreground mt-1">Отзывов</div>
            </div>
          </div>
        </div>

        {/* Admin Link if super_admin */}
        {user.role === 'super_admin' && (
          <Button variant="outline" className="w-full h-12 border-primary text-primary hover:bg-primary/10 rounded-xl" asChild>
            <a href="/admin">Панель администратора</a>
          </Button>
        )}
      </div>
    </Layout>
  );
}

function BadgeLevel({ deals }: { deals: number }) {
  if (deals > 50) return <div className="text-xs font-bold px-2 py-1 rounded-full bg-amber-500/20 text-amber-500 border border-amber-500/30">Опытный</div>;
  if (deals > 10) return <div className="text-xs font-bold px-2 py-1 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30">Надежный</div>;
  return <div className="text-xs font-bold px-2 py-1 rounded-full bg-secondary text-muted-foreground border border-white/10">Новый</div>;
}
