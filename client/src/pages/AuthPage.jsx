import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import useAuthStore from '../context/useAuthStore';

function AuthPage({ mode = 'login' }) {
  const isRegister = mode === 'register';
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const payload = isRegister
        ? {
            name: form.name,
            email: form.email,
            phone: form.phone || undefined,
            password: form.password,
          }
        : { email: form.email, password: form.password };

      const res = await api.post(endpoint, payload);
      setAuth(res.data.data.user, res.data.data.token);
      navigate('/catalog');
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="rounded-xl bg-white border border-brand-border p-6 sm:p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-brand-espresso">
          {isRegister ? 'Create your RentEase account' : 'Welcome back'}
        </h1>
        <p className="text-sm text-brand-muted mt-1">
          {isRegister
            ? 'Start renting furniture and appliances in minutes.'
            : 'Sign in to manage your rentals and cart.'}
        </p>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {isRegister && (
            <>
              <div>
                <label className="block text-sm font-medium text-brand-espresso mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-caramel"
                  placeholder="Rahul Sharma"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-brand-espresso mb-1">
                  Phone (optional)
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-caramel"
                  placeholder="9876543210"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-brand-espresso mb-1">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-caramel"
              placeholder="rahul@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-brand-espresso mb-1">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-lg border border-brand-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-caramel"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[44px] py-2.5 rounded-lg bg-brand-cocoa text-white font-semibold hover:bg-brand-caramel disabled:opacity-50 transition"
          >
            {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        {!isRegister && (
          <div className="mt-4 p-3 rounded-lg bg-brand-cream border border-brand-border text-xs text-brand-espresso">
            Demo User: <code>rahul@example.com</code> / <code>User@123</code>
          </div>
        )}

        <p className="mt-5 text-center text-sm text-brand-muted">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <Link
            to={isRegister ? '/login' : '/register'}
            className="font-semibold text-brand-cocoa hover:text-brand-caramel"
          >
            {isRegister ? 'Sign in' : 'Register'}
          </Link>
        </p>
      </div>
    </div>
  );
}

export default AuthPage;
