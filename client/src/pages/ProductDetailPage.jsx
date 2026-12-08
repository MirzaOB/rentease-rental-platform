import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ShieldCheck, Truck, Check, ShoppingBag } from 'lucide-react';
import api from '../services/api';
import useCityStore from '../context/useCityStore';
import useCartStore from '../context/useCartStore';
import ProductThumbnail from '../components/ProductThumbnail';
import TenureSelector from '../components/TenureSelector';
import { formatINR } from '../utils/format';

function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { selectedCity } = useCityStore();
  const addItem = useCartStore((s) => s.addItem);

  const [selectedPlan, setSelectedPlan] = useState(null);
  const [added, setAdded] = useState(false);

  const { data: product, isLoading, isError } = useQuery({
    queryKey: ['product', slug, selectedCity.slug],
    queryFn: async () => {
      const res = await api.get(`/products/${slug}`, {
        params: { city: selectedCity.slug },
      });
      return res.data.data;
    },
  });

  const defaultPlan =
    product?.tenurePlans?.find((p) => p.months === 12) || product?.tenurePlans?.[0] || null;
  const activePlan = selectedPlan?.productId === product?.id ? selectedPlan : defaultPlan;

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="h-96 rounded-xl bg-brand-cream/40 animate-pulse border border-brand-border" />
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h1 className="text-2xl font-bold text-brand-espresso">Product not found</h1>
        <Link to="/catalog" className="mt-4 inline-block text-sm font-semibold text-brand-cocoa underline">
          Back to Catalog
        </Link>
      </div>
    );
  }

  const cityStock = product.inventories?.find((i) => i.city?.slug === selectedCity.slug);
  const availableUnits = cityStock?.availableUnits ?? 0;

  const handleAddToCart = () => {
    if (!activePlan || availableUnits <= 0) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      categoryType: product.category?.type,
      tenureMonths: activePlan.months,
      monthlyRent: activePlan.monthlyRent,
      securityDeposit: product.securityDeposit,
      citySlug: selectedCity.slug,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Link
        to="/catalog"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-muted hover:text-brand-espresso mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Catalog
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left: Visual & Specs */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-xl overflow-hidden border border-brand-border bg-white">
            <ProductThumbnail product={product} />
          </div>

          <div className="rounded-xl border border-brand-border bg-white p-6">
            <h2 className="text-lg font-bold text-brand-espresso">About this item</h2>
            <p className="mt-2 text-sm text-brand-muted leading-relaxed">{product.description}</p>

            {product.specs && Object.keys(product.specs).length > 0 && (
              <div className="mt-6 pt-5 border-t border-brand-border">
                <h3 className="text-sm font-semibold text-brand-espresso mb-3">Specifications</h3>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  {Object.entries(product.specs).map(([key, val]) => (
                    <div key={key} className="p-3 rounded-lg bg-brand-cream/40 border border-brand-border/60">
                      <dt className="text-xs uppercase tracking-wider text-brand-muted">{key}</dt>
                      <dd className="font-semibold text-brand-espresso mt-0.5">{String(val)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>

        {/* Right: Sticky Burgundy & Warm Charcoal Pricing & Tenure Box */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 rounded-xl bg-brand-cream border border-brand-border p-6 space-y-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-cocoa">
              {product.category?.name}
            </span>
            <h1 className="mt-1 text-2xl font-bold text-brand-espresso">{product.title}</h1>
          </div>

          {product.tenurePlans?.length > 0 && (
            <TenureSelector
              plans={product.tenurePlans}
              selectedMonths={activePlan?.months}
              onSelect={setSelectedPlan}
            />
          )}

          {/* Price Breakdown */}
          <div className="rounded-xl bg-white border border-brand-border p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-brand-muted">Monthly Rent</span>
              <span className="text-2xl font-bold text-brand-cocoa tabular-nums">
                {activePlan ? `${formatINR(activePlan.monthlyRent)}/mo` : '—'}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm pt-2 border-t border-brand-border/70">
              <span className="text-brand-muted">Refundable Security Deposit</span>
              <span className="font-semibold text-brand-espresso tabular-nums">
                {formatINR(product.securityDeposit)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-brand-muted">Delivery &amp; Installation</span>
              <span className="font-semibold text-green-700">FREE</span>
            </div>
          </div>

          {/* City Stock & Delivery SLA */}
          <div className="space-y-2 text-xs text-brand-espresso">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-brand-caramel shrink-0" />
              <span>
                {availableUnits > 0
                  ? `In stock in ${selectedCity.name} (${availableUnits} available) • ${selectedCity.deliverySlaHours}-hr delivery`
                  : `Currently out of stock in ${selectedCity.name}`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-green-700 shrink-0" />
              <span>100% refundable deposit upon return inspection</span>
            </div>
          </div>

          {/* Primary CTA */}
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              disabled={availableUnits <= 0 || !activePlan}
              onClick={handleAddToCart}
              className="w-full min-h-[48px] px-5 py-3 rounded-lg bg-brand-cocoa text-white font-semibold hover:bg-brand-caramel disabled:opacity-50 transition inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-caramel focus-visible:ring-offset-2"
            >
              {added ? (
                <>
                  <Check className="w-5 h-5" />
                  Added to Cart
                </>
              ) : (
                <>
                  <ShoppingBag className="w-5 h-5" />
                  Add to Cart ({activePlan?.months} mo plan)
                </>
              )}
            </button>

            {added && (
              <button
                type="button"
                onClick={() => navigate('/cart')}
                className="w-full min-h-[44px] px-4 py-2 rounded-lg bg-white text-brand-cocoa border border-brand-cocoa text-sm font-semibold hover:bg-brand-cream transition"
              >
                View Cart &amp; Checkout
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetailPage;
