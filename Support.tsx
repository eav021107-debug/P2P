import { useState } from "react";
import { Link } from "wouter";
import { Layout } from "@/components/Layout";
import { PageHeader } from "@/components/PageHeader";
import { useSupportTickets, useCreateSupportTicket } from "@/hooks/use-support";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { HelpCircle, MessagesSquare, Plus } from "lucide-react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";

export default function Support() {
  const { data: tickets, isLoading } = useSupportTickets();
  const { mutateAsync: createTicket, isPending } = useCreateSupportTicket();
  const [title, setTitle] = useState("");
  const [open, setOpen] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;
    await createTicket({ title });
    setTitle("");
    setOpen(false);
  };

  return (
    <Layout>
      <PageHeader 
        title="Поддержка" 
        rightAction={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="rounded-full bg-primary/20 text-primary hover:bg-primary/30 border-0">
                <Plus className="w-4 h-4 mr-1"/> Обращение
              </Button>
            </DialogTrigger>
            <DialogContent className="glass-panel border-white/10 sm:max-w-md w-[90%] rounded-3xl">
              <DialogHeader>
                <DialogTitle>Новое обращение</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4 mt-4">
                <Input 
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Краткая тема (например: Ошибка оплаты)"
                  className="h-12 bg-background border-white/10 rounded-xl focus:border-primary/50"
                />
                <Button type="submit" disabled={isPending || !title} className="w-full h-12 rounded-xl bg-primary">
                  {isPending ? "Создание..." : "Создать"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="p-4 space-y-3">
        {isLoading ? (
          [...Array(3)].map((_, i) => <div key={i} className="h-20 glass-panel rounded-2xl animate-pulse"></div>)
        ) : tickets?.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground flex flex-col items-center">
            <HelpCircle className="w-12 h-12 mb-3 opacity-20" />
            <p>Обращений пока нет.</p>
          </div>
        ) : (
          tickets?.map(ticket => (
            <Link key={ticket.id} href={`/support/${ticket.id}`}>
              <div className="glass-panel p-4 rounded-2xl hover:bg-white/5 transition-all cursor-pointer border border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                    <MessagesSquare className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground line-clamp-1">{ticket.title}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {format(new Date(ticket.createdAt!), 'dd MMM, HH:mm', { locale: ru })}
                    </p>
                  </div>
                </div>
                <Badge variant="outline" className={ticket.status === 'OPEN' ? 'text-blue-400 border-blue-400/30' : 'text-muted-foreground'}>
                  {ticket.status === 'OPEN' ? 'Открыт' : 'Закрыт'}
                </Badge>
              </div>
            </Link>
          ))
        )}
      </div>
    </Layout>
  );
}
