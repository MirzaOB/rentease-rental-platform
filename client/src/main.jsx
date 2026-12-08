import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createRealtimeClient } from '@neon/realtime/client';
import { RealtimeProvider } from '@neon/realtime-react';
import App from './App.jsx';
import './index.css';

const realtimeClient = import.meta.env.VITE_NEON_REALTIME_URL
  ? createRealtimeClient({ url: import.meta.env.VITE_NEON_REALTIME_URL })
  : null;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      retry: 1,
    },
  },
});

const appTree = (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </QueryClientProvider>
);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {realtimeClient ? (
      <RealtimeProvider client={realtimeClient}>{appTree}</RealtimeProvider>
    ) : (
      appTree
    )}
  </StrictMode>
);
