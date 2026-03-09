import { useState } from "react";
import { useParams } from "wouter";
import { format } from "date-fns";
import { Send, User as UserIcon, HelpCircle, Paperclip } from "lucide-react";
import { Layout } from "@/components/Layout";
import { PageHeader } from "@/components/PageHeader";
import { useSupportTickets, useSupportMessages, useSendSupportMessage } from "@/hooks/use-support";
import { api, buildUrl } from "@shared/routes";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function SupportView() {
  const { id } = useParams();
  const ticketId = parseInt(id || "0");
  const { user } = useAuth();
  
  // Find ticket from list
  const { data: tickets } = useSupportTickets();
  const ticket = tickets?.find(t => t.id === ticketId);
  
  const { data: messages, isLoading } = useSupportMessages(ticketId);
  const { mutateAsync: sendMsg, isPending: isSending } = useSendSupportMessage();
  const [attachment, setAttachment] = useState<File | null>(null);
  const [msgText, setMsgText] = useState("");

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgText.trim() && !attachment) return;
    if (attachment) {
      const url = buildUrl(api.support.messagesCreate.path, { id: ticketId });
      const formData = new FormData();
      if (msgText.trim()) formData.append("text", msgText);
      formData.append("file", attachment);
      const res = await fetch(url, {
        method: 'POST',
        body: formData,
        credentials: "include",
      });
      if (!res.ok) {
        // ignore error handling for brevity
      }
    } else {
      await sendMsg({ id: ticketId, text: msgText });
    }
    setMsgText("");
    setAttachment(null);
  };

  if (!ticket || !user) return <Layout hideNav><PageHeader title="Загрузка..." /></Layout>;

  return (
    <Layout hideNav>
      <PageHeader title={`Тикет #${ticket.id}`} />

      <div className="flex flex-col h-[calc(100vh-73px)]">
        <ScrollArea className="flex-1 p-4 pb-20">
          <div className="bg-secondary/30 rounded-2xl p-4 mb-6 border border-white/5">
            <h2 className="font-semibold text-lg text-foreground flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-primary" /> {ticket.title}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">Статус: {ticket.status}</p>
          </div>

          <div className="space-y-4">
            {messages?.map(msg => {
              const isMe = msg.authorUserId === user.id;
              return (
                <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  {!isMe && (
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center mr-2 mt-auto">
                      <UserIcon className="w-4 h-4 text-primary" />
                    </div>
                  )}
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                      isMe
                        ? 'bg-primary text-primary-foreground rounded-br-sm'
                        : 'bg-secondary text-secondary-foreground rounded-bl-sm border border-white/5'
                    }`}
                  >
                    {/* Render attachment if present */}
                    {msg.attachmentUrl && (
                      msg.attachmentType && msg.attachmentType.startsWith('image') ? (
                        <img
                          src={msg.attachmentUrl}
                          alt="attachment"
                          className="max-h-40 max-w-full mb-1 rounded-lg border border-white/10"
                        />
                      ) : (
                        <a
                          href={msg.attachmentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline text-primary block mb-1"
                        >
                          Скачать файл
                        </a>
                      )
                    )}
                    {msg.text && <div>{msg.text}</div>}
                    <div
                      className={`text-[10px] mt-1 text-right ${
                        isMe ? 'text-primary-foreground/70' : 'text-muted-foreground'
                      }`}
                    >
                      {format(new Date(msg.createdAt!), 'HH:mm')}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>

        {ticket.status !== 'CLOSED' && (
          <div className="fixed bottom-0 left-0 w-full glass-header border-t-white/10 p-3 pb-safe z-50 flex justify-center">
            <div className="w-full max-w-md">
              <form onSubmit={handleSend} className="flex gap-2 relative items-center">
                <Input 
                  value={msgText}
                  onChange={e => setMsgText(e.target.value)}
                  placeholder="Написать ответ..." 
                  className="h-12 flex-1 bg-secondary/80 border-white/10 rounded-full pr-12 text-base"
                />
                {/* Attachment input */}
                <label className="absolute right-12 top-1 h-10 w-10 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 cursor-pointer">
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      setAttachment(file);
                    }}
                  />
                  <Paperclip className="w-4 h-4 text-muted-foreground" />
                </label>
                <Button 
                  type="submit" 
                  size="icon" 
                  disabled={(!msgText.trim() && !attachment) || isSending}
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
