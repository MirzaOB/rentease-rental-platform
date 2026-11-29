import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useCityStore = create(
  persist(
    (set) => ({
      selectedCity: {
        slug: 'bengaluru',
        name: 'Bengaluru',
        deliverySlaHours: 48,
      },
      isCityModalOpen: false,
      setCity: (city) =>
        set({
          selectedCity: {
            slug: city.slug,
            name: city.name,
            deliverySlaHours: city.deliverySlaHours || 72,
          },
          isCityModalOpen: false,
        }),
      openCityModal: () => set({ isCityModalOpen: true }),
      closeCityModal: () => set({ isCityModalOpen: false }),
    }),
    { name: 'rentease-city' }
  )
);

export default useCityStore;
