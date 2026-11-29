import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { CheckCircle2, CreditCard, ShieldAlert, ArrowRight } from 'lucide-react';
import api from '../services/api';
import useAuthStore from '../context/useAuthStore';
import useCartStore from '../context/useCartStore';
import useCityStore from '../context/useCityStore';
import { formatINR } from '../utils/format';

const SLOTS = [
  'Morning (9 AM - 1 PM)',
  'Afternoon (1 PM - 5 PM)',
  'Evening (5 PM - 9 PM)',
];

const TOMORROW_ISO = new Date(Date.now() + 86400000).toISOString().split('T')[0];

function CheckoutPage() {
  const user = useAuthStore((s) => s.user);
  const { items, clearCart } = useCartStore();
  const selectedCity = useCityStore((s) => s.selectedCity);

  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryDate, setDeliveryDate] = useState(TOMORROW_ISO);
  const [deliverySlot, setDeliverySlot] = useState(SLOTS[0]);
  const [confirmed, setConfirmed] = useState(null);

  const totalMonthly = items.reduce((sum, i) => sum + i.monthlyRent * i.quantity, 0);
  const totalDeposit = items.reduce((sum, i) => sum + i.securityDeposit * i.quantity, 0);

  const mutation = useMutation({
    mutationFn: async () => {
      const payload = {
        citySlug: selectedCity.slug,
        deliveryAddress,
        deliveryDate,
        deliverySlot,
        items: items.map((i) => ({
          productId: i.productId,
          tenureMonths: i.tenureMonths,
          quantity: i.quantity,
        })),
      };
      const res = await api.post('/rentals/checkout', payload);
      return res.data.data;
    },
    onSuccess: (data) => {
      clearCart();
      setConfirmed(data);
    },
  });

  if (!user) return <Navigate to="/login" replace />;

  if (confirmed) {
    const needsKyc = confirmed.kycStatus !== 'APPROVED';
    return (
      <div className="max-w-2xl mx-auto px-4 py-14">
        <div className="rounded-xl bg-white border border-brand-border p-8 text-center shadow-sm">
          <CheckCircle2 className="w-12 h-12 text-green-700 mx-auto" />
          <h1 className="mt-4 text-2xl font-bold text-brand-espresso">Order Placed Successfully!</h1>
          <p className="mt-2 text-sm text-brand-muted">
            Order ID: <span className="font-mono font-semibold text-brand-espresso">{confirmed.order.id}</span>
          </p>

          {needsKyc && (
            <div className="mt-6 p-4 rounded-xl bg-brand-cream border border-brand-border text-left flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-brand-caramel shrink-0 mt-0.5" />
              <div className="text-sm">
                <div className="font-semibold text-brand-espresso">Complete KYC to unlock delivery</div>
                <p className="text-brand-muted mt-0.5">
                  Your order is in <strong>KYC_PENDING</strong> state. Upload your Government ID so our team can approve dispatch.
                </p>
                <Link
                  to="/kyc"
                  className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-cocoa text-white text-xs font-semibold hover:bg-brand-caramel"
                >
                  Complete KYC Now
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/my-rentals"
              className="px-5 py-2.5 rounded-lg bg-brand-cocoa text-white text-sm font-semibold hover:bg-brand-caramel"
            >
              Go to My Rentals
            </Link>
            <Link
              to="/catalog"
              className="px-5 py-2.5 rounded-lg border border-brand-border text-sm font-semibold text-brand-espresso hover:bg-brand-cream/50"
            >
              Continue Browsing
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) return <Navigate to="/cart" replace />;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (mutation.isPending) return;
    mutation.mutate();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl sm:text-3xl font-bold text-brand-espresso pb-6 border-b border-brand-border">
        Schedule Delivery &amp; Checkout
      </h1>

      <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6 bg-white rounded-xl border border-brand-border p-6">
          {mutation.isError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {mutation.error?.response?.data?.error?.message || 'Checkout failed. Please try again.'}
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-brand-espresso mb-1.5">
              Delivery City
            </label>
            <input
              type="text"
              readOnly
              value={selectedCity.name}
              className="w-full px-3.5 py-2.5 rounded-lg border border-brand-border bg-brand-cream/40 text-sm font-medium text-brand-espresso"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-brand-espresso mb-1.5">
              Full Delivery Address
            </label>
            <textarea
              required
              minLength={10}
              rows={3}
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="Flat/House No, Building, Street, Landmark, Pincode"
              className="w-full px-3.5 py-2.5 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-caramel"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-brand-espresso mb-1.5">
                Preferred Delivery Date
              </label>
              <input
                type="date"
                required
                min={TOMORROW_ISO}
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-caramel"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-brand-espresso mb-1.5">
                Time Slot
              </label>
              <select
                value={deliverySlot}
                onChange={(e) => setDeliverySlot(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-brand-border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-caramel"
              >
                {SLOTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <aside className="lg:col-span-5 rounded-xl bg-brand-cream border border-brand-border p-6 space-y-5">
          <h2 className="text-lg font-bold text-brand-espresso">Simulated Payment</h2>

          <div className="bg-white rounded-xl border border-brand-border p-4 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-brand-muted">Items ({items.reduce((s, i) => s + i.quantity, 0)})</span>
              <span className="font-semibold tabular-nums">{formatINR(totalMonthly)}/mo</span>
            </div>
            <div className="flex justify-between">
              <span className="text-brand-muted">Refundable Deposit</span>
              <span className="font-semibold tabular-nums">{formatINR(totalDeposit)}</span>
            </div>
            <div className="pt-2.5 border-t border-brand-border flex justify-between items-baseline">
              <span className="font-bold text-brand-espresso">Payable Now</span>
              <span className="text-xl font-bold text-brand-cocoa tabular-nums">
                {formatINR(totalMonthly + totalDeposit)}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={mutation.isPending}
            className="w-full min-h-[48px] px-5 py-3 rounded-lg bg-brand-cocoa text-white font-semibold hover:bg-brand-caramel disabled:opacity-50 transition inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-caramel focus-visible:ring-offset-2"
          >
            <CreditCard className="w-5 h-5" />
            {mutation.isPending ? 'Confirming Order...' : 'Confirm & Pay (Simulated)'}
          </button>
        </aside>
      </form>
    </div>
  );
}

export default CheckoutPage;
