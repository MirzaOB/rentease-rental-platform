import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MapPin, X, Clock, Check, Search } from 'lucide-react';
import api from '../services/api';
import useCityStore from '../context/useCityStore';

function CitySelectorModal() {
  const { isCityModalOpen, closeCityModal, selectedCity, setCity } = useCityStore();
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['cities', search],
    queryFn: async () => {
      const res = await api.get('/cities', {
        params: { search: search.trim() || undefined, limit: 24 },
      });
      return res.data;
    },
    enabled: isCityModalOpen,
  });

  const cities = data?.data || [];
  const totalCities = data?.pagination?.total || cities.length;

  useEffect(() => {
    if (!isCityModalOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeCityModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCityModalOpen, closeCityModal]);

  if (!isCityModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-espresso/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="city-modal-title"
      onClick={closeCityModal}
    >
      <div
        className="w-full max-w-lg rounded-xl bg-white border border-brand-border shadow-xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-brand-border">
          <div>
            <h2 id="city-modal-title" className="text-lg font-bold text-brand-espresso">
              Select Your City
            </h2>
            <p className="text-sm text-brand-muted mt-0.5">
              Inventory and delivery timelines are tailored to your city.
            </p>
          </div>
          <button
            type="button"
            onClick={closeCityModal}
            className="p-2 rounded-lg text-brand-muted hover:text-brand-espresso hover:bg-brand-cream/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-caramel"
            aria-label="Close city selector"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 relative">
          <Search className="w-4 h-4 text-brand-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search any Indian city or state (e.g. Jaipur, Chennai, Goa)..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-brand-border bg-brand-cream/25 text-brand-espresso focus:outline-none focus:ring-2 focus:ring-brand-caramel"
          />
          <span className="mt-1.5 block text-[11px] text-brand-muted">
            Showing {cities.length} of {totalCities.toLocaleString('en-IN')} cities in India
          </span>
        </div>

        <div className="mt-4 max-h-[55vh] overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-20 rounded-xl bg-brand-cream/50 animate-pulse border border-brand-border"
                />
              ))
            : cities.length === 0
            ? (
              <p className="col-span-full text-sm text-brand-muted py-6 text-center">
                No matching Indian city found.
              </p>
            )
            : cities.map((city) => {
                const isSelected = city.slug === selectedCity.slug;
                return (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => setCity(city)}
                    className={`flex items-start justify-between p-4 rounded-xl border text-left transition min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-caramel ${
                      isSelected
                        ? 'bg-brand-cream border-brand-caramel'
                        : 'bg-white border-brand-border hover:border-brand-cocoa'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5 font-semibold text-brand-espresso">
                        <MapPin className="w-4 h-4 text-brand-caramel" />
                        <span>{city.name}</span>
                      </div>
                      <p className="text-xs text-brand-muted mt-1 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        Delivered in {city.deliverySlaHours} hrs
                      </p>
                    </div>
                    {isSelected && (
                      <span className="w-5 h-5 rounded-full bg-brand-cocoa text-white flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </button>
                );
              })}
        </div>
      </div>
    </div>
  );
}

export default CitySelectorModal;
