import { useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLiveQuery } from '@neon/realtime-react';
import { Radio } from 'lucide-react';
import api from '../services/api';
import useCityStore from '../context/useCityStore';

const fetchSealedAnnouncements = async () =>
  (await api.get('/realtime/announcements/live')).data.data;

function LiveAnnouncementsInner({ sealedQuery, refreshQuery }) {
  const { data, status } = useLiveQuery(sealedQuery, { refreshQuery });
  const selectedCity = useCityStore((s) => s.selectedCity);
  const latest = data?.[0];
  if (status === 'error' || !latest) return null;

  return (
    <div className="bg-brand-espresso text-brand-cream border-b border-brand-cocoa/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-center gap-2 text-xs sm:text-sm">
        <Radio className="w-3.5 h-3.5 text-brand-taupe animate-pulse shrink-0" />
        <span className="font-semibold">{selectedCity?.name || latest.city_name}:</span>
        <span>{latest.message}</span>
      </div>
    </div>
  );
}

function LiveBanner() {
  const enabled = Boolean(import.meta.env.VITE_NEON_REALTIME_URL);
  const { data: sealedQuery } = useQuery({
    queryKey: ['realtime-announcements-sealed'],
    queryFn: fetchSealedAnnouncements,
    enabled,
    staleTime: 4 * 60 * 1000,
  });

  const refreshQuery = useCallback(() => fetchSealedAnnouncements(), []);

  if (!enabled || !sealedQuery) return null;
  return <LiveAnnouncementsInner sealedQuery={sealedQuery} refreshQuery={refreshQuery} />;
}

export default LiveBanner;
