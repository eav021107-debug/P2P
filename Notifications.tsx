import { Layout } from "@/components/Layout";
import { PageHeader } from "@/components/PageHeader";
import { useNotifications, useReadNotification } from "@/hooks/use-notifications";
import { Bell, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";

export default function Notifications() {
  const { data: notifications, isLoading } = useNotifications();
  const { mutate: markAsRead } = useReadNotification();

  const handleNotificationClick = (id: number, isRead: boolean | null) => {
    if (!isRead) markAsRead(id);
    // Ideally navigate to href here if exists
  };

  return (
    <Layout>
      <PageHeader title="Уведомления" />
      <div className="p-4 space-y-3">
        {isLoading ? (
          [...Array(4)].map((_, i) => <div key={i} className="h-20 glass-panel rounded-2xl animate-pulse"></div>)
        ) : notifications?.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground flex flex-col items-center">
            <Bell className="w-12 h-12 mb-3 opacity-20" />
            <p>Новых уведомлений нет.</p>
          </div>
        ) : (
          notifications?.map(n => (
            <div 
              key={n.id} 
              onClick={() => handleNotificationClick(n.id, n.isRead)}
              className={`glass-panel p-4 rounded-2xl transition-all cursor-pointer border ${!n.isRead ? 'border-primary/50 bg-primary/5' : 'border-white/5 opacity-70'}`}
            >
              <div className="flex gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${!n.isRead ? 'bg-primary/20 text-primary' : 'bg-secondary text-muted-foreground'}`}>
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <h4 className={`text-sm font-semibold mb-0.5 ${!n.isRead ? 'text-foreground' : 'text-muted-foreground'}`}>
                    {n.title}
                  </h4>
                  <p className="text-sm text-muted-foreground line-clamp-2">{n.body}</p>
                  <p className="text-[10px] text-muted-foreground/60 mt-2">
                    {format(new Date(n.createdAt!), 'dd MMM, HH:mm', { locale: ru })}
                  </p>
                </div>
                {!n.isRead && (
                  <div className="ml-auto flex items-start">
                    <div className="w-2 h-2 rounded-full bg-primary mt-1.5" />
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </Layout>
  );
}
