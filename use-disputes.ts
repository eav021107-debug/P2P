import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { Dispute, DisputeMessage } from "@shared/schema";

export function useDisputes() {
  return useQuery<Dispute[]>({
    queryKey: [api.disputes.list.path],
    queryFn: async () => {
      const res = await fetch(api.disputes.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch disputes");
      return res.json();
    },
  });
}

export function useDisputeMessages(id: number) {
  return useQuery<DisputeMessage[]>({
    queryKey: [api.disputes.messagesList.path, id],
    queryFn: async () => {
      const url = buildUrl(api.disputes.messagesList.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch messages");
      return res.json();
    },
    enabled: !!id,
    refetchInterval: 5000,
  });
}

export function useCreateDispute() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { orderId: number; reason: string }) => {
      const res = await fetch(api.disputes.create.path, {
        method: 'POST',
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to open dispute");
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.disputes.list.path] }),
  });
}

export function useSendDisputeMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, text }: { id: number; text: string }) => {
      const url = buildUrl(api.disputes.messagesCreate.path, { id });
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
      queryClient.invalidateQueries({ queryKey: [api.disputes.messagesList.path, id] });
    },
  });
}
