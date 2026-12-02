import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { AuthProvider } from '@/app/providers/AuthProvider';
import { ToastProvider } from '@/app/providers/ToastProvider';
import { router } from '@/app/router';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <div className="ambient-bg">
              <div
                className="ambient-orb -left-24 -top-24 h-[440px] w-[440px]"
                style={{ background: 'radial-gradient(circle, #3b82f6, #60a5fa 60%, transparent)' }}
              />
              <div
                className="ambient-orb right-[-80px] top-[12%] h-[420px] w-[420px]"
                style={{ background: 'radial-gradient(circle, #8b5cf6, #a78bfa 60%, transparent)' }}
              />
              <div
                className="ambient-orb bottom-[-100px] left-[28%] h-[460px] w-[460px]"
                style={{ background: 'radial-gradient(circle, #06b6d4, #38bdf8 60%, transparent)' }}
              />
            </div>
            <RouterProvider router={router} />
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};
