import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, ShieldCheck } from 'lucide-react';
import useCartStore from '../context/useCartStore';
import useAuthStore from '../context/useAuthStore';
import useCityStore from '../context/useCityStore';
import { formatINR } from '../utils/format';

function CartPage() {
  const { items, updateQuantity, removeItem, clearCart } = useCartStore();
  const user = useAuthStore((s) => s.user);
  const selectedCity = useCityStore((s) => s.selectedCity);
  const navigate = useNavigate();

  const totalMonthly = items.reduce((sum, i) => sum + i.monthlyRent * i.quantity, 0);
  const totalDeposit = items.reduce((sum, i) => sum + i.securityDeposit * i.quantity, 0);
  const dueNow = totalMonthly + totalDeposit;

  const handleCheckout = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    navigate('/checkout');
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="p-10 rounded-xl bg-brand-cream/45 border border-brand-border">
          <ShoppingBag className="w-10 h-10 text-brand-cocoa mx-auto" />
          <h1 className="mt-4 text-2xl font-bold text-brand-espresso">Your rental cart is empty</h1>
          <p className="mt-2 text-sm text-brand-muted">
            Explore furniture and appliances available in {selectedCity.name}.
          </p>
          <Link
            to="/catalog"
            className="mt-6 inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-lg bg-brand-cocoa text-white text-sm font-semibold hover:bg-brand-caramel transition"
          >
            Browse Rentals
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between pb-6 border-b border-brand-border">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-brand-espresso">Your Rental Cart</h1>
          <p className="text-sm text-brand-muted mt-1">
            Delivering to <span className="font-semibold text-brand-espresso">{selectedCity.name}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-semibold text-brand-muted hover:text-red-700 transition"
        >
          Clear Cart
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-4">
          {items.map((item) => (
            <div
              key={`${item.productId}-${item.tenureMonths}`}
              className="p-4 sm:p-5 rounded-xl bg-white border border-brand-border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <Link
                  to={`/products/${item.slug}`}
                  className="font-semibold text-brand-espresso hover:text-brand-cocoa transition"
                >
                  {item.title}
                </Link>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-brand-muted">
                  <span className="px-2 py-0.5 rounded-full bg-brand-cream text-brand-cocoa font-medium border border-brand-border">
                    {item.tenureMonths} mo plan
                  </span>
                  <span>Deposit: {formatINR(item.securityDeposit)} / unit</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 sm:gap-5">
                <div className="inline-flex items-center rounded-lg border border-brand-border bg-brand-cream/30">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.productId, item.tenureMonths, -1)}
                    className="p-2 text-brand-espresso hover:text-brand-cocoa focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-caramel rounded-l-lg"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-3 text-sm font-semibold tabular-nums">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.productId, item.tenureMonths, 1)}
                    className="p-2 text-brand-espresso hover:text-brand-cocoa focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-caramel rounded-r-lg"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="text-right min-w-0 sm:min-w-[90px]">
                  <div className="font-bold text-brand-cocoa tabular-nums">
                    {formatINR(item.monthlyRent * item.quantity)}/mo
                  </div>
                  <div className="text-[11px] text-brand-muted tabular-nums">
                    +{formatINR(item.securityDeposit * item.quantity)} dep.
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => removeItem(item.productId, item.tenureMonths)}
                  className="p-2 text-brand-muted hover:text-red-700 transition rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-caramel"
                  aria-label="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside className="lg:col-span-4 rounded-xl bg-brand-cream border border-brand-border p-6 space-y-5">
          <h2 className="text-lg font-bold text-brand-espresso">Order Summary</h2>

          <div className="space-y-3 text-sm bg-white rounded-xl border border-brand-border p-4">
            <div className="flex justify-between">
              <span className="text-brand-muted">1st Month Rent</span>
              <span className="font-semibold text-brand-espresso tabular-nums">
                {formatINR(totalMonthly)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-brand-muted">Refundable Deposit</span>
              <span className="font-semibold text-brand-espresso tabular-nums">
                {formatINR(totalDeposit)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-brand-muted">Delivery &amp; Setup</span>
              <span className="font-semibold text-green-700">FREE</span>
            </div>
            <div className="pt-3 border-t border-brand-border flex justify-between items-baseline">
              <span className="font-bold text-brand-espresso">Total Payable Now</span>
              <span className="text-xl font-bold text-brand-cocoa tabular-nums">
                {formatINR(dueNow)}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2 text-xs text-brand-espresso">
            <ShieldCheck className="w-4 h-4 text-green-700 shrink-0 mt-0.5" />
            <span>Security deposit is 100% refundable upon return inspection.</span>
          </div>

          <button
            type="button"
            onClick={handleCheckout}
            className="w-full min-h-[48px] px-5 py-3 rounded-lg bg-brand-cocoa text-white font-semibold hover:bg-brand-caramel transition inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-caramel focus-visible:ring-offset-2"
          >
            {user ? 'Proceed to Checkout' : 'Sign In to Checkout'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </aside>
      </div>
    </div>
  );
}

export default CartPage;
