import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  render as rtlRender,
  renderHook as rtlRenderHook,
  type RenderHookOptions,
  type RenderOptions,
} from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";

export * from "@testing-library/react";

/** A fresh cache per test: no retries, so failures show straight away. */
export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
      mutations: { retry: false },
    },
  });
}

const withQueryClient = (queryClient: QueryClient) =>
  function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };

/** Testing Library's render, inside a QueryClientProvider. */
export function render(
  ui: ReactElement,
  {
    queryClient = createTestQueryClient(),
    ...options
  }: RenderOptions & { queryClient?: QueryClient } = {},
) {
  return { queryClient, ...rtlRender(ui, { wrapper: withQueryClient(queryClient), ...options }) };
}

/** Testing Library's renderHook, inside a QueryClientProvider. */
export function renderHook<Result, Props>(
  hook: (props: Props) => Result,
  {
    queryClient = createTestQueryClient(),
    ...options
  }: RenderHookOptions<Props> & { queryClient?: QueryClient } = {},
) {
  return {
    queryClient,
    ...rtlRenderHook(hook, { wrapper: withQueryClient(queryClient), ...options }),
  };
}
