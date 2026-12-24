import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api.js';

// Reports are drawn from every area, so they are fetched again each time a page opens.
const useAnalytics = (path, options) =>
  useQuery({
    queryKey: ['analytics', path],
    queryFn: () => api(`/analytics/${path}`),
    staleTime: 0,
    ...options,
  });

export const useReport = (period, date, today) =>
  useAnalytics(`report?period=${period}&date=${date}&today=${today}`, {
    // Keeps the last report on screen while another loads.
    placeholderData: (previous) => (previous?.period === period ? previous : undefined),
  });
export const useTrends = (today) => useAnalytics(`trends?today=${today}`);
