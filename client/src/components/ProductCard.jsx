import { Link } from 'react-router-dom';
import { Clock, ArrowRight } from 'lucide-react';
import ProductThumbnail from './ProductThumbnail';
import useAuthStore from '../context/useAuthStore';
import { formatINR } from '../utils/format';

function ProductCard({ product }) {
  const user = useAuthStore((s) => s.user);
  const lowestPlan = product.tenurePlans?.length
    ? product.tenurePlans.reduce((min, p) => (p.monthlyRent < min.monthlyRent ? p : min), product.tenurePlans[0])
    : null;
  const slaHours = product.inventories?.[0]?.city?.deliverySlaHours || 72;

  return (
    <Link
      to={user ? `/products/${product.slug}` : '/login'}
      className="group flex flex-col rounded-xl bg-white border border-brand-border overflow-hidden hover:border-brand-caramel hover:shadow-md transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-caramel"
    >
      <ProductThumbnail product={product} />

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-brand-cream text-brand-espresso border border-brand-border/80">
            <Clock className="w-3 h-3 text-brand-caramel" />
            {slaHours} hrs delivery
          </span>
          <h3 className="mt-2.5 text-base font-semibold text-brand-espresso group-hover:text-brand-cocoa transition line-clamp-2">
            {product.title}
          </h3>
        </div>

        <div className="pt-3 border-t border-brand-border/70 flex items-center justify-between">
          {user ? (
            <div>
              <span className="text-xs text-brand-muted block">Starting from</span>
              <span className="text-lg font-bold text-brand-cocoa tabular-nums">
                {lowestPlan ? `${formatINR(lowestPlan.monthlyRent)}/mo` : '—'}
              </span>
            </div>
          ) : (
            <div>
              <span className="text-xs text-brand-muted block">Pricing</span>
              <span className="text-sm font-semibold text-brand-cocoa">Sign in to view price</span>
            </div>
          )}
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-cocoa group-hover:text-brand-caramel transition">
            {user ? 'View Plans' : 'Sign In'}
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export default ProductCard;
