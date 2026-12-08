import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { BarChart3, ShieldCheck, Package, Wrench, Boxes, Check, X, Eye, Minus, Plus, Sofa, Upload, Users, MapPin, Download } from 'lucide-react';
import api from '../services/api';
import useAuthStore from '../context/useAuthStore';
import { formatINR } from '../utils/format';

const ORDER_STATUSES = [
  'PLACED',
  'KYC_PENDING',
  'CONFIRMED',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
];

const TICKET_STATUSES = ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED'];

function AdminDashboardPage() {
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();

  const [tab, setTab] = useState('orders');
  const [inspectModal, setInspectModal] = useState(null);
  const [conditionStatus, setConditionStatus] = useState('GOOD');
  const [damageDeduction, setDamageDeduction] = useState(0);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [citySearch, setCitySearch] = useState('');
  const [newCity, setNewCity] = useState({ name: '', state: '', deliverySlaHours: 48 });
  const [newProd, setNewProd] = useState({
    title: '',
    description: '',
    categoryId: '',
    securityDeposit: 1499,
    imageUrl: '',
    rent3: 999,
    rent6: 849,
    rent12: 699,
    rent24: 599,
    initialUnits: 10,
  });

  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageSuccessMsg, setImageSuccessMsg] = useState('');

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setImageSuccessMsg('');
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await api.post('/products/upload-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const webpUrl = res.data.data.imageUrl;
      setNewProd((p) => ({ ...p, imageUrl: webpUrl }));
      setImageSuccessMsg('✓ File converted to WebP format successfully!');
    } catch (err) {
      alert(err.response?.data?.error?.message || 'Failed to convert image to WebP');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleConvertUrl = async () => {
    if (!newProd.imageUrl || !newProd.imageUrl.startsWith('http')) return;
    setUploadingImage(true);
    setImageSuccessMsg('');
    try {
      const res = await api.post('/products/convert-url-to-webp', { url: newProd.imageUrl });
      const webpUrl = res.data.data.imageUrl;
      setNewProd((p) => ({ ...p, imageUrl: webpUrl }));
      setImageSuccessMsg('✓ Image downloaded and converted to WebP!');
    } catch (err) {
      alert(err.response?.data?.error?.message || 'Failed to convert URL to WebP');
    } finally {
      setUploadingImage(false);
    }
  };

  const isAdmin = user?.role === 'ADMIN';

  const { data: kpis } = useQuery({
    queryKey: ['admin-kpis'],
    queryFn: async () => (await api.get('/admin/kpis')).data.data,
    enabled: isAdmin,
  });

  const { data: orders = [] } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: async () => (await api.get('/admin/orders')).data.data,
    enabled: isAdmin && tab === 'orders',
  });

  const { data: kycQueue = [] } = useQuery({
    queryKey: ['admin-kyc'],
    queryFn: async () => (await api.get('/admin/kyc-queue')).data.data,
    enabled: isAdmin && tab === 'kyc',
  });

  const { data: tickets = [] } = useQuery({
    queryKey: ['admin-tickets'],
    queryFn: async () => (await api.get('/admin/tickets')).data.data,
    enabled: isAdmin && tab === 'tickets',
  });

  const { data: inventory = [] } = useQuery({
    queryKey: ['admin-inventory'],
    queryFn: async () => (await api.get('/admin/inventory')).data.data,
    enabled: isAdmin && tab === 'inventory',
  });

  const { data: adminProducts = [] } = useQuery({
    queryKey: ['admin-products'],
    queryFn: async () => (await api.get('/products/admin/all')).data.data,
    enabled: isAdmin && tab === 'catalog',
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await api.get('/products/categories')).data.data,
    enabled: isAdmin && tab === 'catalog',
  });

  const { data: citiesRes } = useQuery({
    queryKey: ['cities', citySearch],
    queryFn: async () =>
      (await api.get('/cities', { params: { search: citySearch.trim() || undefined, limit: 30 } })).data,
    enabled: isAdmin && (tab === 'catalog' || tab === 'cities'),
  });
  const cities = citiesRes?.data || [];
  const totalCitiesCount = citiesRes?.pagination?.total || cities.length;

  const { data: adminUsers = [] } = useQuery({
    queryKey: ['admin-users'],
    queryFn: async () => (await api.get('/admin/users')).data.data,
    enabled: isAdmin && tab === 'users',
  });

  const createCityMutation = useMutation({
    mutationFn: async () => {
      const slug = newCity.name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      return (
        await api.post('/cities', {
          name: newCity.name.trim(),
          slug,
          state: newCity.state.trim(),
          deliverySlaHours: Number(newCity.deliverySlaHours) || 48,
        })
      ).data.data;
    },
    onSuccess: () => {
      setNewCity({ name: '', state: '', deliverySlaHours: 48 });
      queryClient.invalidateQueries({ queryKey: ['cities'] });
    },
  });

  const orderStatusMutation = useMutation({
    mutationFn: async ({ orderId, orderStatus }) =>
      (await api.patch(`/admin/orders/${orderId}/status`, { orderStatus })).data.data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      queryClient.invalidateQueries({ queryKey: ['admin-kpis'] });
    },
  });

  const kycReviewMutation = useMutation({
    mutationFn: async ({ userId, status }) =>
      (await api.patch(`/admin/kyc/${userId}/review`, { status })).data.data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-kyc'] });
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      queryClient.invalidateQueries({ queryKey: ['admin-kpis'] });
    },
  });

  const ticketMutation = useMutation({
    mutationFn: async ({ ticketId, status }) =>
      (await api.patch(`/admin/tickets/${ticketId}`, { status })).data.data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-tickets'] });
      queryClient.invalidateQueries({ queryKey: ['admin-kpis'] });
    },
  });

  const inspectMutation = useMutation({
    mutationFn: async () =>
      (
        await api.post(`/admin/returns/${inspectModal.id}/inspect`, {
          conditionStatus,
          damageDeduction: Number(damageDeduction) || 0,
        })
      ).data.data,
    onSuccess: () => {
      setInspectModal(null);
      setDamageDeduction(0);
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      queryClient.invalidateQueries({ queryKey: ['admin-inventory'] });
      queryClient.invalidateQueries({ queryKey: ['admin-kpis'] });
    },
  });

  const inventoryMutation = useMutation({
    mutationFn: async ({ inventoryId, totalUnits, availableUnits }) =>
      (await api.patch(`/admin/inventory/${inventoryId}`, { totalUnits, availableUnits })).data.data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-inventory'] });
      queryClient.invalidateQueries({ queryKey: ['admin-kpis'] });
    },
  });

  const toggleProductMutation = useMutation({
    mutationFn: async ({ id, isActive }) =>
      (await api.patch(`/products/${id}`, { isActive })).data.data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['featured-products'] });
    },
  });

  const createProductMutation = useMutation({
    mutationFn: async () => {
      const slug = newProd.title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      const payload = {
        title: newProd.title.trim(),
        slug,
        description: newProd.description.trim(),
        categoryId: newProd.categoryId || categories[0]?.id,
        securityDeposit: Number(newProd.securityDeposit) || 0,
        images: newProd.imageUrl.trim() ? [newProd.imageUrl.trim()] : [],
        tenurePlans: [
          { months: 3, monthlyRent: Number(newProd.rent3) },
          { months: 6, monthlyRent: Number(newProd.rent6) },
          { months: 12, monthlyRent: Number(newProd.rent12) },
          { months: 24, monthlyRent: Number(newProd.rent24) },
        ],
        cityStock: cities.map((c) => ({
          cityId: c.id,
          units: Number(newProd.initialUnits) || 0,
        })),
      };
      return (await api.post('/products', payload)).data.data;
    },
    onSuccess: () => {
      setShowAddProduct(false);
      setNewProd({
        title: '',
        description: '',
        categoryId: '',
        securityDeposit: 1499,
        imageUrl: '',
        rent3: 999,
        rent6: 849,
        rent12: 699,
        rent24: 599,
        initialUnits: 10,
      });
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      queryClient.invalidateQueries({ queryKey: ['admin-inventory'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['featured-products'] });
    },
  });

  const openProtectedDoc = async (docUrl) => {
    const filename = docUrl.split('/').pop();
    const res = await api.get(`/uploads/${filename}`, { responseType: 'blob' });
    const blobUrl = URL.createObjectURL(res.data);
    window.open(blobUrl, '_blank', 'noopener,noreferrer');
  };

  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;

  const kpiCards = [
    { label: 'Active Rentals', value: kpis?.activeRentals ?? '—' },
    { label: 'Monthly Recurring Rev.', value: kpis ? formatINR(kpis.mrr) : '—' },
    { label: 'Inventory Utilization', value: kpis ? `${kpis.utilizationRate}%` : '—' },
    { label: 'Customer Retention', value: kpis ? `${kpis.retentionRate ?? 0}%` : '—' },
    { label: 'Avg Ticket Resolution', value: kpis ? `${kpis.avgResolutionHours ?? 0}h` : '—' },
    { label: 'Open Tickets', value: kpis?.openTickets ?? '—' },
    { label: 'Pending KYC', value: kpis?.pendingKyc ?? '—' },
  ];

  const tabs = [
    { id: 'orders', label: 'Orders & Returns', Icon: Package },
    { id: 'kyc', label: 'KYC Queue', Icon: ShieldCheck },
    { id: 'tickets', label: 'Maintenance', Icon: Wrench },
    { id: 'inventory', label: 'City Inventory', Icon: Boxes },
    { id: 'catalog', label: 'Catalog', Icon: Sofa },
    { id: 'users', label: 'Users', Icon: Users },
    { id: 'cities', label: 'Service Areas', Icon: MapPin },
  ];

  const exportCsvReport = async () => {
    const orderRows = orders.length ? orders : (await api.get('/admin/orders')).data.data;
    const csvEscape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lines = [
      ['Order ID', 'Customer', 'Email', 'City', 'Monthly Rent (INR)', 'Deposit (INR)', 'Order Status', 'Payment Status', 'Created At'],
      ...orderRows.map((o) => [
        o.id,
        o.user?.name,
        o.user?.email,
        o.city?.name,
        o.totalMonthlyRent,
        o.totalDeposit,
        o.orderStatus,
        o.paymentStatus,
        o.createdAt,
      ]),
    ]
      .map((row) => row.map(csvEscape).join(','))
      .join('\n');

    const blob = new Blob([lines], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rentease-orders-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-brand-border">
        <div className="flex items-center gap-2.5">
          <BarChart3 className="w-6 h-6 text-brand-caramel" />
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-brand-espresso">Admin Operations</h1>
            <p className="text-sm text-brand-muted">
              Monitor KPIs, approve KYC, dispatch orders, resolve maintenance, and settle returns.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={exportCsvReport}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-brand-border bg-white text-xs sm:text-sm font-semibold text-brand-espresso hover:border-brand-caramel transition"
        >
          <Download className="w-4 h-4 text-brand-cocoa" />
          Export Orders CSV
        </button>
      </div>

      {/* KPI Cards */}
      <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {kpiCards.map((k) => (
          <div key={k.label} className="p-4 rounded-xl bg-brand-cream/55 border border-brand-border">
            <span className="text-xs font-medium text-brand-muted">{k.label}</span>
            <div className="mt-1 text-2xl font-bold text-brand-espresso tabular-nums">{k.value}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-brand-border pb-4">
        {tabs.map((t) => {
          const TabIcon = t.Icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition ${
                active
                  ? 'bg-brand-cocoa text-white'
                  : 'bg-white text-brand-espresso border border-brand-border hover:border-brand-caramel'
              }`}
            >
              <TabIcon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {tab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <p className="text-sm text-brand-muted py-8 text-center">No orders placed yet.</p>
            ) : (
              orders.map((order) => (
                <div key={order.id} className="rounded-xl bg-white border border-brand-border p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="font-mono text-xs text-brand-muted">#{order.id.slice(-8)}</span>
                      <div className="font-semibold text-brand-espresso">
                        {order.user?.name} ({order.user?.email}) — {order.city?.name}
                      </div>
                      <div className="text-xs text-brand-muted">{order.deliveryAddress}</div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-bold text-brand-cocoa tabular-nums">
                        {formatINR(order.totalMonthlyRent)}/mo
                      </span>
                      <select
                        value={order.orderStatus}
                        onChange={(e) =>
                          orderStatusMutation.mutate({ orderId: order.id, orderStatus: e.target.value })
                        }
                        className="px-3 py-1.5 rounded-lg border border-brand-border text-xs font-semibold bg-brand-cream/40"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s.replace(/_/g, ' ')}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-brand-border/70 grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {order.rentalItems.map((item) => (
                      <div
                        key={item.id}
                        className="p-3 rounded-lg bg-brand-cream/30 border border-brand-border/70 flex items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <div className="font-semibold text-brand-espresso">{item.product?.title}</div>
                          <div className="text-brand-muted">
                            {item.tenureMonths} mo • {item.status.replace(/_/g, ' ')} • Dep {formatINR(item.depositAmount)}
                          </div>
                        </div>
                        {item.status === 'RETURN_REQUESTED' && (
                          <button
                            type="button"
                            onClick={() => setInspectModal(item)}
                            className="px-3 py-1.5 rounded-lg bg-brand-cocoa text-white font-semibold hover:bg-brand-caramel shrink-0"
                          >
                            Inspect Return
                          </button>
                        )}
                        {item.returnInspection && (
                          <span className="text-green-700 font-semibold shrink-0">
                            Refunded {formatINR(item.returnInspection.refundAmount)}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'kyc' && (
          <div className="space-y-4">
            {kycQueue.length === 0 ? (
              <p className="text-sm text-brand-muted py-8 text-center">No pending KYC submissions.</p>
            ) : (
              kycQueue.map((u) => {
                const doc = u.kycDocuments?.[0];
                return (
                  <div
                    key={u.id}
                    className="p-5 rounded-xl bg-white border border-brand-border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="font-semibold text-brand-espresso">{u.name}</div>
                      <div className="text-xs text-brand-muted">
                        {u.email} • {doc ? `${doc.idType}: ${doc.idNumber}` : 'No doc'}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {doc?.docUrl && (
                        <button
                          type="button"
                          onClick={() => openProtectedDoc(doc.docUrl)}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-brand-border text-xs font-semibold text-brand-espresso hover:border-brand-caramel"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View ID
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={kycReviewMutation.isPending}
                        onClick={() => kycReviewMutation.mutate({ userId: u.id, status: 'APPROVED' })}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-green-700 text-white text-xs font-semibold hover:bg-green-800"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={kycReviewMutation.isPending}
                        onClick={() => kycReviewMutation.mutate({ userId: u.id, status: 'REJECTED' })}
                        className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-red-700 text-white text-xs font-semibold hover:bg-red-800"
                      >
                        <X className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {tab === 'tickets' && (
          <div className="space-y-4">
            {tickets.length === 0 ? (
              <p className="text-sm text-brand-muted py-8 text-center">No maintenance tickets.</p>
            ) : (
              tickets.map((t) => (
                <div
                  key={t.id}
                  className="p-5 rounded-xl bg-white border border-brand-border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-xs font-bold text-brand-cocoa">{t.issueType}</div>
                    <div className="font-semibold text-brand-espresso mt-0.5">
                      {t.rentalItem?.product?.title} — {t.user?.name}
                    </div>
                    <p className="text-xs text-brand-muted mt-1">{t.description}</p>
                  </div>
                  <select
                    value={t.status}
                    onChange={(e) =>
                      ticketMutation.mutate({ ticketId: t.id, status: e.target.value })
                    }
                    className="px-3 py-1.5 rounded-lg border border-brand-border text-xs font-semibold bg-brand-cream/40"
                  >
                    {TICKET_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s.replace(/_/g, ' ')}
                      </option>
                    ))}
                  </select>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'inventory' && (
          <div className="overflow-x-auto rounded-xl border border-brand-border bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-brand-cream/55 border-b border-brand-border text-xs uppercase text-brand-muted">
                <tr>
                  <th className="px-4 py-3">City</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3 text-right">Available</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3 text-right">Adjust Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/70">
                {inventory.map((inv) => (
                  <tr key={inv.id}>
                    <td className="px-4 py-3 font-medium text-brand-espresso">{inv.city?.name}</td>
                    <td className="px-4 py-3 text-brand-espresso">{inv.product?.title}</td>
                    <td className="px-4 py-3 text-right font-bold text-brand-cocoa tabular-nums">
                      {inv.availableUnits}
                    </td>
                    <td className="px-4 py-3 text-right text-brand-muted tabular-nums">
                      {inv.totalUnits}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={inv.availableUnits <= 0 || inv.totalUnits <= 0 || inventoryMutation.isPending}
                          onClick={() =>
                            inventoryMutation.mutate({
                              inventoryId: inv.id,
                              totalUnits: inv.totalUnits - 1,
                              availableUnits: inv.availableUnits - 1,
                            })
                          }
                          className="p-1.5 rounded-md border border-brand-border hover:border-brand-caramel disabled:opacity-40"
                          aria-label="Decrease stock"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={inventoryMutation.isPending}
                          onClick={() =>
                            inventoryMutation.mutate({
                              inventoryId: inv.id,
                              totalUnits: inv.totalUnits + 1,
                              availableUnits: inv.availableUnits + 1,
                            })
                          }
                          className="p-1.5 rounded-md border border-brand-border hover:border-brand-caramel disabled:opacity-40"
                          aria-label="Increase stock"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'catalog' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowAddProduct(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-cocoa text-white text-sm font-semibold hover:bg-brand-caramel"
              >
                <Plus className="w-4 h-4" />
                Add Product
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {adminProducts.map((p) => (
                <div
                  key={p.id}
                  className="p-4 rounded-xl bg-white border border-brand-border flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {p.images?.[0] ? (
                      <img
                        src={p.images[0]}
                        alt={p.title}
                        className="w-16 h-12 rounded-lg object-cover border border-brand-border shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-12 rounded-lg bg-brand-cream border border-brand-border flex items-center justify-center shrink-0">
                        <Sofa className="w-5 h-5 text-brand-cocoa" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="font-semibold text-brand-espresso truncate">{p.title}</div>
                      <div className="text-xs text-brand-muted">
                        {p.category?.name} • Deposit {formatINR(p.securityDeposit)}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={toggleProductMutation.isPending}
                    onClick={() =>
                      toggleProductMutation.mutate({ id: p.id, isActive: !p.isActive })
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border shrink-0 ${
                      p.isActive
                        ? 'bg-green-50 text-green-800 border-green-200'
                        : 'bg-stone-100 text-stone-600 border-stone-200'
                    }`}
                  >
                    {p.isActive ? 'Active' : 'Hidden'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'users' && (
          <div className="overflow-x-auto rounded-xl border border-brand-border bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-brand-cream/55 border-b border-brand-border text-xs uppercase text-brand-muted">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email &amp; Phone</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">KYC Status</th>
                  <th className="px-4 py-3">Orders</th>
                  <th className="px-4 py-3">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/70">
                {adminUsers.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3 font-medium text-brand-espresso">{u.name}</td>
                    <td className="px-4 py-3 text-xs text-brand-muted">
                      <div>{u.email}</div>
                      {u.phone && <div>{u.phone}</div>}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-brand-cream text-brand-cocoa border border-brand-border">
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-brand-espresso">
                      {u.kycStatus}
                    </td>
                    <td className="px-4 py-3 tabular-nums font-semibold">{u._count?.orders ?? 0}</td>
                    <td className="px-4 py-3 text-xs text-brand-muted">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'cities' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <input
                  type="search"
                  value={citySearch}
                  onChange={(e) => setCitySearch(e.target.value)}
                  placeholder="Search cities or states..."
                  className="w-full sm:w-72 px-3 py-2 rounded-lg border border-brand-border text-sm bg-white"
                />
                <span className="text-xs text-brand-muted">
                  Showing {cities.length} of {totalCitiesCount.toLocaleString('en-IN')} cities
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-1">
                {cities.map((c) => (
                  <div
                    key={c.id}
                    className="p-4 rounded-xl bg-white border border-brand-border flex items-center justify-between"
                  >
                    <div>
                      <div className="font-semibold text-brand-espresso">{c.name}</div>
                      <div className="text-xs text-brand-muted">
                        {c.state} • {c.deliverySlaHours}-hr delivery SLA
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-green-50 text-green-800 border border-green-200">
                      Active
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!createCityMutation.isPending) createCityMutation.mutate();
              }}
              className="lg:col-span-5 rounded-xl bg-brand-cream/45 border border-brand-border p-5 space-y-3"
            >
              <h3 className="font-bold text-brand-espresso">Add Service City</h3>
              {createCityMutation.isError && (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                  {createCityMutation.error?.response?.data?.error?.message || 'Failed to add city'}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-brand-espresso mb-1">City Name</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={newCity.name}
                  onChange={(e) => setNewCity({ ...newCity, name: e.target.value })}
                  placeholder="e.g. Chennai"
                  className="w-full px-3 py-2 rounded-lg border border-brand-border text-sm bg-white"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-brand-espresso mb-1">State</label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={newCity.state}
                    onChange={(e) => setNewCity({ ...newCity, state: e.target.value })}
                    placeholder="e.g. Tamil Nadu"
                    className="w-full px-3 py-2 rounded-lg border border-brand-border text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-espresso mb-1">SLA (hrs)</label>
                  <input
                    type="number"
                    required
                    min={12}
                    max={240}
                    value={newCity.deliverySlaHours}
                    onChange={(e) => setNewCity({ ...newCity, deliverySlaHours: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-brand-border text-sm bg-white tabular-nums"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={createCityMutation.isPending}
                className="w-full py-2.5 rounded-lg bg-brand-cocoa text-white text-sm font-semibold hover:bg-brand-caramel disabled:opacity-50"
              >
                {createCityMutation.isPending ? 'Adding...' : 'Add Service Area'}
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Add Product Modal */}
      {showAddProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-espresso/50 p-4"
          onClick={() => setShowAddProduct(false)}
        >
          <div
            className="w-full max-w-lg rounded-xl bg-white border border-brand-border p-6 shadow-xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-brand-border">
              <h2 className="font-bold text-brand-espresso">Add New Product</h2>
              <button
                type="button"
                onClick={() => setShowAddProduct(false)}
                className="p-1.5 rounded-lg text-brand-muted hover:text-brand-espresso"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!createProductMutation.isPending) createProductMutation.mutate();
              }}
              className="mt-4 space-y-4"
            >
              {createProductMutation.isError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                  {createProductMutation.error?.response?.data?.error?.message || 'Failed to create product'}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-brand-espresso mb-1">Title</label>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={newProd.title}
                  onChange={(e) => setNewProd({ ...newProd, title: e.target.value })}
                  placeholder="e.g. Ergonomic Mesh Office Chair"
                  className="w-full px-3 py-2 rounded-lg border border-brand-border text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-brand-espresso mb-1">Category</label>
                  <select
                    value={newProd.categoryId || categories[0]?.id || ''}
                    onChange={(e) => setNewProd({ ...newProd, categoryId: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-brand-border text-sm bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-espresso mb-1">
                    Security Deposit (₹)
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={newProd.securityDeposit}
                    onChange={(e) => setNewProd({ ...newProd, securityDeposit: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-brand-border text-sm tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-espresso mb-1">
                  Description
                </label>
                <textarea
                  required
                  minLength={10}
                  rows={2}
                  value={newProd.description}
                  onChange={(e) => setNewProd({ ...newProd, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-brand-border text-sm"
                />
              </div>

              <div className="space-y-2 p-3 rounded-xl bg-brand-cream/35 border border-brand-border">
                <label className="block text-xs font-semibold text-brand-espresso">
                  Product Image (Auto-Converted to WebP)
                </label>

                {/* Option A: Upload local image file */}
                <div className="flex items-center gap-2">
                  <label className="flex-1 cursor-pointer inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-brand-border bg-white text-xs font-semibold text-brand-espresso hover:bg-brand-cream/60 transition">
                    <Upload className="w-3.5 h-3.5 text-brand-cocoa" />
                    <span>{uploadingImage ? 'Converting to WebP...' : 'Upload Image (PNG, JPG, etc.)'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingImage}
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Option B: Enter image URL and optionally convert */}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newProd.imageUrl}
                    onChange={(e) => setNewProd({ ...newProd, imageUrl: e.target.value })}
                    placeholder="or paste image URL..."
                    className="flex-1 px-3 py-1.5 rounded-lg border border-brand-border text-xs bg-white"
                  />
                  {newProd.imageUrl?.startsWith('http') && !newProd.imageUrl.endsWith('.webp') && (
                    <button
                      type="button"
                      disabled={uploadingImage}
                      onClick={handleConvertUrl}
                      className="px-2.5 py-1.5 rounded-lg bg-brand-cocoa text-white text-xs font-semibold hover:bg-brand-espresso disabled:opacity-50 transition shrink-0"
                    >
                      {uploadingImage ? 'Converting...' : 'Convert to WebP'}
                    </button>
                  )}
                </div>

                {/* Status & Preview */}
                {imageSuccessMsg && (
                  <p className="text-[11px] font-semibold text-green-700">{imageSuccessMsg}</p>
                )}

                {newProd.imageUrl && (
                  <div className="mt-2 flex items-center gap-3 p-2 rounded-lg bg-white border border-brand-border">
                    <img
                      src={
                        newProd.imageUrl.startsWith('http')
                          ? newProd.imageUrl
                          : `${(import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1').replace(/\/api\/v1\/?$/, '')}${newProd.imageUrl}`
                      }
                      alt="Product preview"
                      className="w-12 h-12 rounded object-cover border border-brand-border"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="inline-block text-[10px] font-bold px-1.5 py-0.5 rounded bg-green-50 text-green-800 border border-green-200">
                        {newProd.imageUrl.includes('.webp') ? 'WebP Optimized' : 'Standard URL'}
                      </span>
                      <p className="text-[11px] text-brand-muted truncate mt-0.5">{newProd.imageUrl}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  ['3 mo', 'rent3'],
                  ['6 mo', 'rent6'],
                  ['12 mo', 'rent12'],
                  ['24 mo', 'rent24'],
                ].map(([label, key]) => (
                  <div key={key}>
                    <label className="block text-[11px] font-semibold text-brand-muted mb-1">
                      {label} (₹/mo)
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={newProd[key]}
                      onChange={(e) => setNewProd({ ...newProd, [key]: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-brand-border text-xs tabular-nums"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-espresso mb-1">
                  Initial Stock Per City
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={newProd.initialUnits}
                  onChange={(e) => setNewProd({ ...newProd, initialUnits: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-brand-border text-sm tabular-nums"
                />
              </div>

              <button
                type="submit"
                disabled={createProductMutation.isPending}
                className="w-full min-h-[44px] py-2.5 rounded-lg bg-brand-cocoa text-white text-sm font-semibold hover:bg-brand-caramel disabled:opacity-50"
              >
                {createProductMutation.isPending ? 'Creating...' : 'Create Product'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Return Inspection Modal */}
      {inspectModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-espresso/50 p-4"
          onClick={() => setInspectModal(null)}
        >
          <div
            className="w-full max-w-md rounded-xl bg-white border border-brand-border p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-bold text-brand-espresso">Inspect Returned Item</h2>
            <p className="text-xs text-brand-muted mt-1">
              {inspectModal.product?.title} • Deposit held: {formatINR(inspectModal.depositAmount)}
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!inspectMutation.isPending) inspectMutation.mutate();
              }}
              className="mt-4 space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-brand-espresso mb-1">
                  Condition
                </label>
                <select
                  value={conditionStatus}
                  onChange={(e) => setConditionStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-brand-border text-sm bg-white"
                >
                  <option value="GOOD">Good (No damage)</option>
                  <option value="MINOR_WEAR">Minor Wear</option>
                  <option value="DAMAGED">Damaged</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-espresso mb-1">
                  Damage Deduction (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  max={inspectModal.depositAmount}
                  value={damageDeduction}
                  onChange={(e) => setDamageDeduction(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-brand-border text-sm tabular-nums"
                />
              </div>

              <div className="p-3 rounded-lg bg-brand-cream text-xs font-semibold text-brand-espresso flex justify-between">
                <span>Refund to Customer:</span>
                <span className="tabular-nums">
                  {formatINR(Math.max(0, inspectModal.depositAmount - (Number(damageDeduction) || 0)))}
                </span>
              </div>

              <button
                type="submit"
                disabled={inspectMutation.isPending}
                className="w-full min-h-[44px] py-2.5 rounded-lg bg-brand-cocoa text-white text-sm font-semibold hover:bg-brand-caramel disabled:opacity-50"
              >
                {inspectMutation.isPending ? 'Processing...' : 'Complete Inspection & Refund'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboardPage;
