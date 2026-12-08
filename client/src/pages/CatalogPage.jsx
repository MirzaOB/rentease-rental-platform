import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, SlidersHorizontal } from 'lucide-react';
import api from '../services/api';
import useCityStore from '../context/useCityStore';
import ProductCard from '../components/ProductCard';

const CATEGORIES = [
  { label: 'All Items', slug: '' },
  { label: 'Furniture', slug: 'furniture' },
  { label: 'Appliances', slug: 'appliances' },
];

function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { selectedCity } = useCityStore();

  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || '';
  const page = Math.max(1, parseInt(searchParams.get('page'), 10) || 1);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['products', selectedCity.slug, category, search, page],
    queryFn: async () => {
      const res = await api.get('/products', {
        params: {
          city: selectedCity.slug,
          category: category || undefined,
          search: search || undefined,
          page,
          limit: 12,
        },
      });
      return res.data;
    },
  });

  const rawProducts = data?.data || [];
  const minRentOf = (p) =>
    p.tenurePlans?.length ? Math.min(...p.tenurePlans.map((t) => t.monthlyRent)) : 0;
  const products =
    sort === 'rent-asc'
      ? [...rawProducts].sort((a, b) => minRentOf(a) - minRentOf(b))
      : sort === 'rent-desc'
      ? [...rawProducts].sort((a, b) => minRentOf(b) - minRentOf(a))
      : rawProducts;
  const pagination = data?.pagination || { page: 1, totalPages: 1, total: 0 };

  const updateFilter = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => {
      if (v) next.set(k, String(v));
      else next.delete(k);
    });
    if (!('page' in updates)) next.delete('page');
    setSearchParams(next);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-brand-border">
        <div>
          <h1 className="text-3xl font-bold text-brand-espresso">
            Rentals in {selectedCity.name}
          </h1>
          <p className="text-sm text-brand-muted mt-1">
            {pagination.total} items available for delivery within {selectedCity.deliverySlaHours} hours.
          </p>
        </div>

        {/* Page-level search & category control bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-brand-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => updateFilter({ search: e.target.value })}
              placeholder="Filter by name..."
              className="w-full sm:w-60 pl-9 pr-3 py-2 text-sm rounded-lg border border-brand-border bg-white text-brand-espresso focus:outline-none focus:ring-2 focus:ring-brand-caramel"
            />
          </div>

          <div className="inline-flex rounded-lg border border-brand-border p-1 bg-brand-cream/40 overflow-x-auto max-w-full">
            {CATEGORIES.map((c) => {
              const active = category === c.slug;
              return (
                <button
                  key={c.slug || 'all'}
                  type="button"
                  onClick={() => updateFilter({ category: c.slug })}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${
                    active
                      ? 'bg-brand-cocoa text-white'
                      : 'text-brand-espresso hover:bg-white'
                  }`}
                >
                  {c.label}
                </button>
              );
            })}
          </div>

          <select
            value={sort}
            onChange={(e) => updateFilter({ sort: e.target.value })}
            aria-label="Sort products"
            className="px-3 py-2 rounded-lg border border-brand-border bg-white text-xs font-semibold text-brand-espresso focus:outline-none focus:ring-2 focus:ring-brand-caramel"
          >
            <option value="">Sort: Featured</option>
            <option value="rent-asc">Rent: Low to High</option>
            <option value="rent-desc">Rent: High to Low</option>
          </select>
        </div>
      </div>

      {isError ? (
        <div className="mt-12 text-center py-14 rounded-xl bg-brand-cream/40 border border-brand-border">
          <h2 className="text-lg font-semibold text-brand-espresso">Failed to load rentals</h2>
          <p className="text-sm text-brand-muted mt-1">Please check your connection and try again.</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 px-4 py-2 rounded-lg bg-brand-cocoa text-white text-sm font-semibold hover:bg-brand-caramel transition"
          >
            Retry
          </button>
        </div>
      ) : isLoading ? (
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-72 rounded-xl bg-brand-cream/40 animate-pulse border border-brand-border"
            />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="mt-12 text-center py-14 rounded-xl bg-brand-cream/40 border border-brand-border">
          <SlidersHorizontal className="w-8 h-8 text-brand-muted mx-auto" />
          <h2 className="mt-3 text-lg font-semibold text-brand-espresso">No matching rentals found</h2>
          <p className="text-sm text-brand-muted mt-1">
            Try clearing your search or switching categories.
          </p>
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className="mt-4 px-4 py-2 rounded-lg bg-brand-cocoa text-white text-sm font-semibold hover:bg-brand-caramel transition"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => updateFilter({ page: page - 1 })}
                className="px-4 py-2 rounded-lg border border-brand-border text-sm font-medium disabled:opacity-40 hover:bg-brand-cream/50"
              >
                Previous
              </button>
              <span className="text-sm text-brand-muted px-3 tabular-nums">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => updateFilter({ page: page + 1 })}
                className="px-4 py-2 rounded-lg border border-brand-border text-sm font-medium disabled:opacity-40 hover:bg-brand-cream/50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default CatalogPage;
