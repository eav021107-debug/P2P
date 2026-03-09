import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";
import type { User } from "@shared/schema";

export function useAuth() {
  const { data: user, isLoading, error } = useQuery<User | null>({
    queryKey: [api.auth.me.path],
    queryFn: async () => {
      const res = await fetch(api.auth.me.path, { credentials: "include" });
      if (res.status === 401) return null;
      if (!res.ok) throw new Error("Failed to fetch user");
      const data = await res.json();
      return data;
    },
    retry: false,
  });

  return {
    user,
    isLoading,
    error,
  };
}
