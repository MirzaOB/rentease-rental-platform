import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ShieldCheck, Upload, Clock, CheckCircle2, XCircle } from 'lucide-react';
import api from '../services/api';
import useAuthStore from '../context/useAuthStore';

const STATUS_BADGE = {
  PENDING: { label: 'Pending Submission', cls: 'bg-amber-50 text-amber-800 border-amber-200', Icon: Clock },
  SUBMITTED: { label: 'Under Review', cls: 'bg-brand-cream text-brand-cocoa border-brand-border', Icon: Clock },
  APPROVED: { label: 'KYC Approved', cls: 'bg-green-50 text-green-800 border-green-200', Icon: CheckCircle2 },
  REJECTED: { label: 'Rejected — Resubmit', cls: 'bg-red-50 text-red-800 border-red-200', Icon: XCircle },
};

function KycPage() {
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();

  const [idType, setIdType] = useState('AADHAAR');
  const [idNumber, setIdNumber] = useState('');
  const [docFile, setDocFile] = useState(null);
  const [workProofFile, setWorkProofFile] = useState(null);

  const { data: kycData, isLoading } = useQuery({
    queryKey: ['kyc-status'],
    queryFn: async () => {
      const res = await api.get('/kyc/status');
      return res.data.data;
    },
    enabled: Boolean(user),
  });

  const mutation = useMutation({
    mutationFn: async () => {
      const formData = new FormData();
      formData.append('idType', idType);
      formData.append('idNumber', idNumber);
      if (docFile) formData.append('docFile', docFile);
      if (workProofFile) formData.append('workProofFile', workProofFile);

      const res = await api.post('/kyc/submit', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kyc-status'] });
      setIdNumber('');
      setDocFile(null);
      setWorkProofFile(null);
    },
  });

  if (!user) return <Navigate to="/login" replace />;

  const status = kycData?.kycStatus || user.kycStatus || 'PENDING';
  const badge = STATUS_BADGE[status] || STATUS_BADGE.PENDING;
  const BadgeIcon = badge.Icon;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (mutation.isPending || !docFile) return;
    mutation.mutate();
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-brand-border">
        <div>
          <h1 className="text-2xl font-bold text-brand-espresso">KYC Verification</h1>
          <p className="text-sm text-brand-muted mt-1">
            Required once before your first furniture or appliance delivery.
          </p>
        </div>
        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${badge.cls}`}>
          <BadgeIcon className="w-3.5 h-3.5" />
          {badge.label}
        </span>
      </div>

      {isLoading ? (
        <div className="mt-6 h-48 rounded-xl bg-brand-cream/40 animate-pulse border border-brand-border" />
      ) : status === 'APPROVED' ? (
        <div className="mt-8 p-6 rounded-xl bg-green-50 border border-green-200 flex items-start gap-3">
          <ShieldCheck className="w-6 h-6 text-green-700 shrink-0" />
          <div>
            <h2 className="font-semibold text-green-900">Your KYC is verified</h2>
            <p className="text-sm text-green-800 mt-1">
              You are all set for express delivery across all RentEase cities.
            </p>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-8 rounded-xl bg-white border border-brand-border p-6 space-y-5">
          {mutation.isError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {mutation.error?.response?.data?.error?.message || 'KYC upload failed'}
            </div>
          )}

          {mutation.isSuccess && (
            <div className="p-3 rounded-lg bg-green-50 border border-green-200 text-sm text-green-800">
              Documents submitted! Our verification team will review them shortly.
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-brand-espresso mb-1.5">
                Government ID Type
              </label>
              <select
                value={idType}
                onChange={(e) => setIdType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-brand-border text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-caramel"
              >
                <option value="AADHAAR">Aadhaar Card</option>
                <option value="PAN">PAN Card</option>
                <option value="PASSPORT">Passport</option>
                <option value="DRIVING_LICENSE">Driving License</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-brand-espresso mb-1.5">
                ID Number
              </label>
              <input
                type="text"
                required
                minLength={4}
                value={idNumber}
                onChange={(e) => setIdNumber(e.target.value)}
                placeholder="e.g. ABCDE1234F"
                className="w-full px-3.5 py-2.5 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-caramel"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-brand-espresso mb-1.5">
              Upload ID Proof (JPG, PNG, WEBP, PDF — max 5MB)
            </label>
            <input
              type="file"
              required
              accept=".jpg,.jpeg,.png,.webp,.pdf"
              onChange={(e) => setDocFile(e.target.files?.[0] || null)}
              className="w-full text-sm text-brand-muted file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border file:border-brand-border file:text-xs file:font-semibold file:bg-brand-cream file:text-brand-cocoa hover:file:bg-brand-cream/70"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-brand-espresso mb-1.5">
              Student ID / Employment Proof (Optional)
            </label>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.pdf"
              onChange={(e) => setWorkProofFile(e.target.files?.[0] || null)}
              className="w-full text-sm text-brand-muted file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border file:border-brand-border file:text-xs file:font-semibold file:bg-brand-cream file:text-brand-cocoa hover:file:bg-brand-cream/70"
            />
          </div>

          <button
            type="submit"
            disabled={mutation.isPending || !docFile}
            className="w-full min-h-[48px] px-5 py-3 rounded-lg bg-brand-cocoa text-white font-semibold hover:bg-brand-caramel disabled:opacity-50 transition inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-caramel focus-visible:ring-offset-2"
          >
            <Upload className="w-4 h-4" />
            {mutation.isPending ? 'Uploading...' : 'Submit KYC Documents'}
          </button>
        </form>
      )}
    </div>
  );
}

export default KycPage;
