import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { SupportTicket, SupportMessage } from "@shared/schema";

export function useSupportTickets() {
  return useQuery<SupportTicket[]>({
    queryKey: [api.support.list.path],
    queryFn: async () => {
      const res = await fetch(api.support.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch tickets");
      return res.json();
    },
  });
}

export function useSupportMessages(id: number) {
  return useQuery<SupportMessage[]>({
    queryKey: [api.support.messagesList.path, id],
    queryFn: async () => {
      const url = buildUrl(api.support.messagesList.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch ticket messages");
      return res.json();
    },
    enabled: !!id,
    refetchInterval: 5000,
  });
}

export function useCreateSupportTicket() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { title: string; linkedOrderId?: number }) => {
      const res = await fetch(api.support.create.path, {
        method: 'POST',
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create ticket");
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.support.list.path] }),
  });
}

export function useSendSupportMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, text }: { id: number; text: string }) => {
      const url = buildUrl(api.support.messagesCreate.path, { id });
      const res = await fetch(url, {
        method: 'POST',
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to send message");
      return res.json();
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: [api.support.messagesList.path, id] });
    },
  });
}
