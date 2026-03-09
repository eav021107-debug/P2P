import { useState } from "react";
import { useParams } from "wouter";
import { Layout } from "@/components/Layout";
import { PageHeader } from "@/components/PageHeader";
import { useDisputes, useDisputeMessages, useSendDisputeMessage } from "@/hooks/use-disputes";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ShieldAlert, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function DisputeView() {
  const { id } = useParams();
  const disputeId = parseInt(id || "0");
  const { user } = useAuth();
  const { data: disputes } = useDisputes();
  const dispute = disputes?.find(d => d.id === disputeId);
  const { data: messages } = useDisputeMessages(disputeId);
  const { mutateAsync: sendMsg, isPending: isSending } = useSendDisputeMessage();
  const [msgText, setMsgText] = useState("");
  const { toast } = useToast();

  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgText.trim()) return;
    try {
      await sendMsg({ id: disputeId, text: msgText });
      setMsgText("");
    } catch (err) {
      toast({ title: "Ошибка отправки", variant: "destructive" });
    }
  };

  const resolveDispute = async (resolution: string) => {
    try {
      const res = await fetch(`/api/disputes/${disputeId}/resolve`, {
        method: 'POST',
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resolution }),
        credentials: "include"
      });
      if (!res.ok) throw new Error("Failed");
      toast({ title: "Спор решен" });
      window.location.reload();
    } catch (err) {
      toast({ title: "Ошибка", variant: "destructive" });
    }
  };

  if (!dispute || !user) return <Layout hideNav><PageHeader title="Загрузка..." /></Layout>;

  return (
    <Layout hideNav>
      <PageHeader title={`Спор #${dispute.id}`} />

      <div className="flex flex-col h-[calc(100vh-73px)]">
        <ScrollArea className="flex-1 p-4 pb-20">
          <div className="glass-panel p-5 rounded-2xl mb-6 border border-destructive/20 bg-destructive/5 relative overflow-hidden">
            <ShieldAlert className="absolute -right-4 -bottom-4 w-24 h-24 text-destructive/10" />
            <h2 className="font-semibold text-lg text-destructive mb-1">Причина спора</h2>
            <p className="text-sm text-foreground">{dispute.reason}</p>
            <p className="text-xs text-muted-foreground mt-3">Связанный ордер: #{dispute.orderId}</p>
          </div>

          {isAdmin && dispute.status === 'OPEN' && (
            <div className="grid grid-cols-2 gap-3 mb-6">
              <Button onClick={() => resolveDispute('REFUNDED')} variant="outline" className="border-orange-500/50 text-orange-500 hover:bg-orange-500/10">
                В пользу возврата
              </Button>
              <Button onClick={() => resolveDispute('DELIVERED')} variant="outline" className="border-emerald-500/50 text-emerald-500 hover:bg-emerald-500/10">
                В пользу выдачи
              </Button>
            </div>
          )}

          <div className="space-y-4">
            {messages?.map(msg => {
              const isMe = msg.authorUserId === user.id;
              // Admin messages could be styled differently, but sticking to Me vs Them
              return (
                <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                    isMe 
                      ? 'bg-primary text-primary-foreground rounded-br-sm' 
                      : 'bg-secondary text-secondary-foreground rounded-bl-sm border border-white/5'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>

        {dispute.status === 'OPEN' && (
          <div className="fixed bottom-0 left-0 w-full glass-header border-t-white/10 p-3 pb-safe z-50 flex justify-center">
            <div className="w-full max-w-md">
              <form onSubmit={handleSend} className="flex gap-2 relative">
                <Input 
                  value={msgText}
                  onChange={e => setMsgText(e.target.value)}
                  placeholder="Доказательства или сообщение..." 
                  className="h-12 bg-secondary/80 border-white/10 rounded-full pr-12 text-base"
                />
                <Button 
                  type="submit" 
                  size="icon" 
                  disabled={!msgText.trim() || isSending}
                  className="absolute right-1 top-1 h-10 w-10 rounded-full bg-primary hover:bg-primary/90"
                >
                  <Send className="w-4 h-4 text-white ml-0.5" />
                </Button>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
