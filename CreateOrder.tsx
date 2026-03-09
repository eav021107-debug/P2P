import { useState } from "react";
import { useLocation } from "wouter";
import { Layout } from "@/components/Layout";
import { PageHeader } from "@/components/PageHeader";
import { useCreateOrder } from "@/hooks/use-orders";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { DollarSign, Shield } from "lucide-react";

export default function CreateOrder() {
  const [, setLocation] = useLocation();
  const { mutateAsync: createOrder, isPending } = useCreateOrder();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    title: "",
    amount: "",
    description: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.amount) return;

    try {
      const amountInCents = Math.round(parseFloat(formData.amount) * 100);
      const newOrder = await createOrder({
        title: formData.title,
        amount: amountInCents,
        description: formData.description,
      });
      toast({ title: "Сделка создана", description: "Ордер успешно сформирован." });
      setLocation(`/orders/${newOrder.id}`);
    } catch (error) {
      toast({ title: "Ошибка", description: "Не удалось создать сделку", variant: "destructive" });
    }
  };

  return (
    <Layout hideNav>
      <PageHeader title="Создание сделки" />
      
      <div className="p-4 space-y-6">
        <div className="glass-panel p-5 rounded-2xl flex gap-4 items-center bg-primary/5 border-primary/20">
          <Shield className="text-primary w-8 h-8 flex-shrink-0" />
          <p className="text-sm text-primary/90 leading-tight">Средства резервируются на смарт-контракте до подтверждения передачи товара/услуги.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label className="text-muted-foreground ml-1">Название товара или услуги</Label>
            <Input 
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
              placeholder="Например: Дизайн сайта"
              className="h-14 bg-secondary/50 border-white/5 text-lg rounded-xl focus:border-primary/50"
              required
            />
          </div>

          <div className="space-y-2">
            <Label className="text-muted-foreground ml-1">Сумма сделки (USD)</Label>
            <div className="relative">
              <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input 
                type="number"
                step="0.01"
                min="1"
                value={formData.amount}
                onChange={e => setFormData({ ...formData, amount: e.target.value })}
                placeholder="0.00"
                className="h-14 bg-secondary/50 border-white/5 pl-12 text-xl font-bold rounded-xl focus:border-primary/50"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-muted-foreground ml-1">Описание и условия (опционально)</Label>
            <Textarea 
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              placeholder="Опишите детальные условия сделки..."
              className="min-h-[120px] bg-secondary/50 border-white/5 rounded-xl resize-none focus:border-primary/50"
            />
          </div>

          <div className="pt-4">
            <Button 
              type="submit" 
              disabled={isPending || !formData.title || !formData.amount}
              className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-primary to-indigo-600 rounded-xl shadow-lg shadow-primary/20 hover:opacity-90 transition-all"
            >
              {isPending ? "Создание..." : "Создать ордер"}
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
