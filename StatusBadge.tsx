import { Badge } from "@/components/ui/badge";

const STATUS_MAP: Record<string, { label: string; color: string }> = {
  WAITING_PAYMENT: { label: "Ожидает оплаты", color: "bg-amber-500/15 text-amber-500 border-amber-500/30" },
  PAID_ESCROW: { label: "Оплачено", color: "bg-blue-500/15 text-blue-400 border-blue-500/30" },
  DELIVERED: { label: "Передано", color: "bg-indigo-500/15 text-indigo-400 border-indigo-500/30" },
  COMPLETED: { label: "Завершено", color: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
  DISPUTE: { label: "Спор", color: "bg-destructive/15 text-destructive border-destructive/30" },
  CANCELLED: { label: "Отменено", color: "bg-muted text-muted-foreground border-border" },
  REFUNDED: { label: "Возврат", color: "bg-orange-500/15 text-orange-400 border-orange-500/30" },
  OPEN: { label: "Открыто", color: "bg-blue-500/15 text-blue-400 border-blue-500/30" },
  IN_PROGRESS: { label: "В работе", color: "bg-amber-500/15 text-amber-500 border-amber-500/30" },
  CLOSED: { label: "Закрыто", color: "bg-muted text-muted-foreground border-border" },
  RESOLVED: { label: "Решено", color: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
};

export function StatusBadge({ status }: { status: string }) {
  const config = STATUS_MAP[status] || { label: status, color: "bg-muted text-muted-foreground" };
  
  return (
    <Badge variant="outline" className={`font-medium ${config.color}`}>
      {config.label}
    </Badge>
  );
}
