'use client';

import { ThemeProvider, LocaleProvider } from '@/contexts';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';

export function Providers({ children }: { children: React.ReactNode }) {
    const [queryClient] = useState(
        () =>
            new QueryClient({
                defaultOptions: {
                    queries: {
                        staleTime: 60 * 1000, // 1 minute
                        retry: 1,
                    },
                },
            })
    );

    return (
        <QueryClientProvider client={queryClient}>
            <ThemeProvider defaultTheme="dark">
                <LocaleProvider defaultLocale="tr">
                    {children}
                </LocaleProvider>
            </ThemeProvider>
        </QueryClientProvider>
    );
}
