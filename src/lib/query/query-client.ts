import { QueryClient } from "@tanstack/react-query";

/** Cache for Supabase data: fresh for a minute, loads retried once, saves never retried. */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        retry: 1,
      },
      mutations: {
        retry: false,
      },
    },
  });
}
