import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MapPin, X, Clock, Check } from 'lucide-react';
import api from '../services/api';
import useCityStore from '../context/useCityStore';

function CitySelectorModal() {
  const { isCityModalOpen, closeCityModal, selectedCity, setCity } = useCityStore();

  const { data: cities = [], isLoading } = useQuery({
    queryKey: ['cities'],
    queryFn: async () => {
      const res = await api.get('/cities');
      return res.data.data;
    },
    enabled: isCityModalOpen,
  });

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

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-20 rounded-xl bg-brand-cream/50 animate-pulse border border-brand-border"
                />
              ))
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
