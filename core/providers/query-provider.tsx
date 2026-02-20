"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useState, type ReactNode } from "react";

// 📌 Why a provider?
// TanStack Query needs a `QueryClient` to manage its cache.
// We wrap the entire app so every component can use `useQuery` / `useMutation`.

// 📌 Why `useState`?
// In Next.js App Router, this component re-renders on navigation.
// `useState` ensures we create the QueryClient only ONCE per session,
// not on every render (which would wipe the cache).

export default function QueryProvider({ children }: { children: ReactNode }) {
    const [queryClient] = useState(
        () =>
            new QueryClient({
                defaultOptions: {
                    queries: {
                        // Data is considered "fresh" for 60 seconds.
                        // During this window, TanStack Query returns the cached data
                        // instantly without refetching.
                        staleTime: 60 * 1000,

                        // If a query fails, retry up to 1 time before showing an error.
                        retry: 1,

                        // Refetch when the browser tab regains focus.
                        refetchOnWindowFocus: false,
                    },
                },
            })
    );

    return (
        <QueryClientProvider client={queryClient}>
            {children}
            {/* 💡 DevTools — only shows in development. 
          Click the floating icon (bottom-left) to inspect cache. */}
            <ReactQueryDevtools initialIsOpen={false} />
        </QueryClientProvider>
    );
}
