import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Sofa, Refrigerator, Truck, RefreshCw, Wrench } from 'lucide-react';
import api from '../services/api';
import useCityStore from '../context/useCityStore';
import useAuthStore from '../context/useAuthStore';
import ProductCard from '../components/ProductCard';
import LiveBanner from '../components/LiveBanner';

function HomePage() {
  const { selectedCity } = useCityStore();
  const isLoggedIn = useAuthStore((s) => Boolean(s.user));

  const { data: featured = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['featured-products', selectedCity.slug, isLoggedIn],
    queryFn: async () => {
      const res = await api.get('/products', {
        params: { city: selectedCity.slug, limit: 4 },
      });
      return res.data.data;
    },
  });

  return (
    <div>
      <LiveBanner />
      {/* Hero Section */}
      <section className="bg-brand-cream border-b border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-white text-brand-cocoa border border-brand-border">
              Available in {selectedCity.name} • {selectedCity.deliverySlaHours}-hr delivery
            </span>
            <h1 className="mt-4 text-3xl sm:text-5xl font-bold tracking-tight text-brand-espresso leading-tight">
              Furnish Your Home Without Buying Anything.
            </h1>
            <p className="mt-4 text-base sm:text-lg text-brand-muted max-w-xl leading-relaxed">
              Rent quality beds, sofas, refrigerators, and washing machines on flexible monthly plans with refundable deposits and free maintenance.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/catalog"
                className="inline-flex items-center gap-2 min-h-[44px] px-6 py-3 rounded-lg bg-brand-cocoa text-white font-semibold hover:bg-brand-espresso transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-caramel focus-visible:ring-offset-2"
              >
                Explore Catalog
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/catalog?category=appliances"
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-3 rounded-lg bg-white text-brand-espresso font-semibold border border-brand-border hover:border-brand-taupe transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-caramel"
              >
                Browse Appliances
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3 sm:gap-4">
            <Link
              to="/catalog?category=furniture"
              className="p-4 sm:p-6 rounded-xl bg-white border border-brand-border hover:border-brand-caramel transition flex flex-col justify-between min-h-[136px] sm:min-h-[160px]"
            >
              <div className="w-11 h-11 rounded-lg bg-brand-cream flex items-center justify-center">
                <Sofa className="w-6 h-6 text-brand-cocoa" />
              </div>
              <div>
                <h2 className="font-bold text-brand-espresso">Furniture</h2>
                <p className="text-xs text-brand-muted mt-1">Beds, Sofas, Desks &amp; Wardrobes</p>
              </div>
            </Link>

            <Link
              to="/catalog?category=appliances"
              className="p-4 sm:p-6 rounded-xl bg-white border border-brand-border hover:border-brand-caramel transition flex flex-col justify-between min-h-[136px] sm:min-h-[160px]"
            >
              <div className="w-11 h-11 rounded-lg bg-brand-cream flex items-center justify-center">
                <Refrigerator className="w-6 h-6 text-brand-cocoa" />
              </div>
              <div>
                <h2 className="font-bold text-brand-espresso">Appliances</h2>
                <p className="text-xs text-brand-muted mt-1">Fridges, Washers, Smart TVs</p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-brand-espresso">Popular in {selectedCity.name}</h2>
            <p className="text-sm text-brand-muted mt-1">
              Ready to ship from our {selectedCity.name} warehouse.
            </p>
          </div>
          <Link
            to="/catalog"
            className="text-sm font-semibold text-brand-cocoa hover:text-brand-caramel inline-flex items-center gap-1"
          >
            View all
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {isError ? (
          <div className="p-6 rounded-xl bg-brand-cream/40 border border-brand-border text-center">
            <p className="text-sm text-brand-espresso font-medium">Unable to load featured rentals.</p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-3 px-4 py-2 rounded-lg bg-brand-cocoa text-white text-xs font-semibold hover:bg-brand-caramel transition"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {isLoading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-72 rounded-xl bg-brand-cream/40 animate-pulse border border-brand-border"
                  />
                ))
              : featured.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        )}
      </section>

      {/* Value Propositions */}
      <section className="bg-brand-cream/45 border-y border-brand-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-white border border-brand-border flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5 text-brand-caramel" />
            </div>
            <div>
              <h3 className="font-semibold text-brand-espresso">Fast Delivery &amp; Setup</h3>
              <p className="text-sm text-brand-muted mt-1">
                Delivered and installed in your apartment within 48–72 hours.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-white border border-brand-border flex items-center justify-center shrink-0">
              <RefreshCw className="w-5 h-5 text-brand-caramel" />
            </div>
            <div>
              <h3 className="font-semibold text-brand-espresso">Free Relocation</h3>
              <p className="text-sm text-brand-muted mt-1">
                Moving apartments? We relocate your rented items without extra hassle.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-white border border-brand-border flex items-center justify-center shrink-0">
              <Wrench className="w-5 h-5 text-brand-caramel" />
            </div>
            <div>
              <h3 className="font-semibold text-brand-espresso">Maintenance Included</h3>
              <p className="text-sm text-brand-muted mt-1">
                Raise a service ticket anytime for quick repair or replacement.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
