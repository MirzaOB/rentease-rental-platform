import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Package, Wrench, CalendarPlus, RotateCcw, X, ArrowRight } from 'lucide-react';
import api from '../services/api';
import useAuthStore from '../context/useAuthStore';
import { formatINR } from '../utils/format';

const TOMORROW_ISO = new Date(Date.now() + 86400000).toISOString().split('T')[0];

const STATUS_STYLE = {
  KYC_PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
  PLACED: 'bg-brand-cream text-brand-cocoa border-brand-border',
  CONFIRMED: 'bg-green-50 text-green-800 border-green-200',
  OUT_FOR_DELIVERY: 'bg-blue-50 text-blue-800 border-blue-200',
  DELIVERED: 'bg-green-50 text-green-800 border-green-200',
  PENDING_DELIVERY: 'bg-brand-cream text-brand-cocoa border-brand-border',
  ACTIVE: 'bg-green-50 text-green-800 border-green-200',
  EXTENDED: 'bg-brand-cream text-brand-cocoa border-brand-border',
  RETURN_REQUESTED: 'bg-amber-50 text-amber-800 border-amber-200',
  RETURNED: 'bg-stone-100 text-stone-700 border-stone-200',
  OPEN: 'bg-amber-50 text-amber-800 border-amber-200',
  ASSIGNED: 'bg-blue-50 text-blue-800 border-blue-200',
  IN_PROGRESS: 'bg-brand-cream text-brand-cocoa border-brand-border',
  RESOLVED: 'bg-green-50 text-green-800 border-green-200',
};

function MyRentalsPage() {
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState('rentals');
  const [ticketModalItem, setTicketModalItem] = useState(null);
  const [issueType, setIssueType] = useState('REPAIR');
  const [description, setDescription] = useState('');
  const [preferredDate, setPreferredDate] = useState(TOMORROW_ISO);
  const [photo, setPhoto] = useState(null);

  const { data: orders = [], isLoading: loadingOrders, isError: errorOrders } = useQuery({
    queryKey: ['my-rentals'],
    queryFn: async () => (await api.get('/rentals/my-rentals')).data.data,
    enabled: Boolean(user),
  });

  const { data: tickets = [], isLoading: loadingTickets } = useQuery({
    queryKey: ['my-tickets'],
    queryFn: async () => (await api.get('/maintenance/my-tickets')).data.data,
    enabled: Boolean(user),
  });

  const extendMutation = useMutation({
    mutationFn: async ({ id, additionalMonths }) =>
      (await api.patch(`/rentals/${id}/extend`, { additionalMonths })).data.data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['my-rentals'] }),
  });

  const returnMutation = useMutation({
    mutationFn: async (id) => (await api.post(`/rentals/${id}/return-request`)).data.data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['my-rentals'] }),
  });

  const ticketMutation = useMutation({
    mutationFn: async () => {
      const formData = new FormData();
      formData.append('rentalItemId', ticketModalItem.id);
      formData.append('issueType', issueType);
      formData.append('description', description);
      if (preferredDate) formData.append('preferredDate', preferredDate);
      if (photo) formData.append('photo', photo);
      return (
        await api.post('/maintenance', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
      ).data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-tickets'] });
      setTicketModalItem(null);
      setDescription('');
      setPhoto(null);
      setActiveTab('tickets');
    },
  });

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-brand-border">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-brand-espresso">My Rentals</h1>
          <p className="text-sm text-brand-muted mt-1">
            Manage active subscriptions, extensions, returns, and maintenance requests.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-brand-border p-1 bg-brand-cream/40">
          <button
            type="button"
            onClick={() => setActiveTab('rentals')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition ${
              activeTab === 'rentals' ? 'bg-brand-cocoa text-white' : 'text-brand-espresso hover:bg-white'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            Orders &amp; Items ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('tickets')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition ${
              activeTab === 'tickets' ? 'bg-brand-cocoa text-white' : 'text-brand-espresso hover:bg-white'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            Maintenance ({tickets.length})
          </button>
        </div>
      </div>

      {activeTab === 'rentals' ? (
        loadingOrders ? (
          <div className="mt-8 space-y-4">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="h-40 rounded-xl bg-brand-cream/40 animate-pulse border border-brand-border" />
            ))}
          </div>
        ) : errorOrders ? (
          <div className="mt-8 p-6 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
            Unable to load your rentals right now.
          </div>
        ) : orders.length === 0 ? (
          <div className="mt-10 p-10 rounded-xl bg-brand-cream/45 border border-brand-border text-center">
            <Package className="w-10 h-10 text-brand-cocoa mx-auto" />
            <h2 className="mt-3 text-lg font-bold text-brand-espresso">No active rentals yet</h2>
            <p className="text-sm text-brand-muted mt-1">
              Browse furniture and appliances to start your first monthly plan.
            </p>
            <Link
              to="/catalog"
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-brand-cocoa text-white text-sm font-semibold hover:bg-brand-caramel"
            >
              Browse Catalog
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-6">
            {orders.map((order) => (
              <div key={order.id} className="rounded-xl bg-white border border-brand-border overflow-hidden">
                <div className="px-5 py-4 bg-brand-cream/45 border-b border-brand-border flex flex-wrap items-center justify-between gap-3 text-sm">
                  <div>
                    <span className="font-mono text-xs text-brand-muted">Order #{order.id.slice(-8)}</span>
                    <div className="font-semibold text-brand-espresso mt-0.5">
                      {order.city?.name} • {new Date(order.deliveryDate).toLocaleDateString('en-IN')} ({order.deliverySlot})
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-brand-cocoa tabular-nums">
                      {formatINR(order.totalMonthlyRent)}/mo
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                        STATUS_STYLE[order.orderStatus] || STATUS_STYLE.PLACED
                      }`}
                    >
                      {order.orderStatus.replace(/_/g, ' ')}
                    </span>
                  </div>
                </div>

                <div className="divide-y divide-brand-border/70">
                  {order.rentalItems.map((item) => {
                    const isReturning = ['RETURN_REQUESTED', 'RETURNED'].includes(item.status);
                    return (
                      <div
                        key={item.id}
                        className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div>
                          <Link
                            to={`/products/${item.product?.slug}`}
                            className="font-semibold text-brand-espresso hover:text-brand-cocoa"
                          >
                            {item.product?.title}
                          </Link>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-brand-muted">
                            <span className="tabular-nums font-medium text-brand-espresso">
                              {formatINR(item.monthlyRent)}/mo
                            </span>
                            <span>• {item.tenureMonths} mo tenure</span>
                            <span>• Deposit {formatINR(item.depositAmount)}</span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                                STATUS_STYLE[item.status] || STATUS_STYLE.PENDING_DELIVERY
                              }`}
                            >
                              {item.status.replace(/_/g, ' ')}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={isReturning || extendMutation.isPending}
                            onClick={() => extendMutation.mutate({ id: item.id, additionalMonths: 3 })}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-brand-border text-xs font-semibold text-brand-espresso hover:border-brand-caramel disabled:opacity-40 transition"
                          >
                            <CalendarPlus className="w-3.5 h-3.5 text-brand-caramel" />
                            Extend +3 mo
                          </button>

                          <button
                            type="button"
                            disabled={isReturning}
                            onClick={() => setTicketModalItem(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-brand-border text-xs font-semibold text-brand-espresso hover:border-brand-caramel disabled:opacity-40 transition"
                          >
                            <Wrench className="w-3.5 h-3.5 text-brand-cocoa" />
                            Maintenance
                          </button>

                          <button
                            type="button"
                            disabled={isReturning || returnMutation.isPending}
                            onClick={() => returnMutation.mutate(item.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-brand-border text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-40 transition"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Request Return
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )
      ) : loadingTickets ? (
        <div className="mt-8 h-40 rounded-xl bg-brand-cream/40 animate-pulse border border-brand-border" />
      ) : tickets.length === 0 ? (
        <div className="mt-10 p-10 rounded-xl bg-brand-cream/45 border border-brand-border text-center">
          <Wrench className="w-10 h-10 text-brand-cocoa mx-auto" />
          <h2 className="mt-3 text-lg font-bold text-brand-espresso">No maintenance tickets</h2>
          <p className="text-sm text-brand-muted mt-1">
            Raise a ticket from any active item in your Orders tab if you need repair or relocation.
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {tickets.map((t) => (
            <div key={t.id} className="p-5 rounded-xl bg-white border border-brand-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-cocoa">
                    {t.issueType}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${STATUS_STYLE[t.status] || STATUS_STYLE.OPEN}`}>
                    {t.status.replace(/_/g, ' ')}
                  </span>
                </div>
                <h3 className="font-semibold text-brand-espresso mt-1">
                  {t.rentalItem?.product?.title}
                </h3>
                <p className="text-sm text-brand-muted mt-1">{t.description}</p>
                {t.resolutionNotes && (
                  <p className="text-xs text-green-800 bg-green-50 px-2.5 py-1.5 rounded-lg mt-2 inline-block">
                    Resolution: {t.resolutionNotes}
                  </p>
                )}
              </div>
              {t.preferredDate && (
                <div className="text-xs text-brand-muted shrink-0">
                  Preferred visit: {new Date(t.preferredDate).toLocaleDateString('en-IN')}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Maintenance Ticket Modal */}
      {ticketModalItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-espresso/50 p-4"
          onClick={() => setTicketModalItem(null)}
        >
          <div
            className="w-full max-w-md rounded-xl bg-white border border-brand-border p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-brand-border">
              <h2 className="font-bold text-brand-espresso">Request Maintenance</h2>
              <button
                type="button"
                onClick={() => setTicketModalItem(null)}
                className="p-1.5 rounded-lg text-brand-muted hover:text-brand-espresso"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!ticketMutation.isPending) ticketMutation.mutate();
              }}
              className="mt-4 space-y-4"
            >
              <div className="text-xs text-brand-muted">
                Item: <strong className="text-brand-espresso">{ticketModalItem.product?.title}</strong>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-espresso mb-1">
                  Issue Type
                </label>
                <select
                  value={issueType}
                  onChange={(e) => setIssueType(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-brand-border text-sm bg-white"
                >
                  <option value="REPAIR">Repair</option>
                  <option value="REPLACEMENT">Replacement</option>
                  <option value="RELOCATION">Relocation</option>
                  <option value="CLEANING">Deep Cleaning</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-espresso mb-1">
                  Description
                </label>
                <textarea
                  required
                  minLength={10}
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the issue (min 10 characters)..."
                  className="w-full px-3 py-2 rounded-lg border border-brand-border text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-espresso mb-1">
                  Preferred Technician Date
                </label>
                <input
                  type="date"
                  min={TOMORROW_ISO}
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-brand-border text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-espresso mb-1">
                  Photo (optional)
                </label>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  onChange={(e) => setPhoto(e.target.files?.[0] || null)}
                  className="w-full text-xs text-brand-muted"
                />
              </div>

              <button
                type="submit"
                disabled={ticketMutation.isPending}
                className="w-full min-h-[44px] py-2.5 rounded-lg bg-brand-cocoa text-white text-sm font-semibold hover:bg-brand-caramel disabled:opacity-50 transition"
              >
                {ticketMutation.isPending ? 'Submitting...' : 'Submit Ticket'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyRentalsPage;
