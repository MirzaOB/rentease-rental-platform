import { Routes, Route, Link, Navigate } from 'react-router-dom';
import useAuthStore from './context/useAuthStore';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CitySelectorModal from './components/CitySelectorModal';
import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import ProductDetailPage from './pages/ProductDetailPage';
import AuthPage from './pages/AuthPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import KycPage from './pages/KycPage';
import MyRentalsPage from './pages/MyRentalsPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

function RequireAuth({ children }) {
  const user = useAuthStore((s) => s.user);
  return user ? children : <Navigate to="/login" replace />;
}

function App() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-brand-espresso">
      <Navbar />
      <CitySelectorModal />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/catalog" element={<RequireAuth><CatalogPage /></RequireAuth>} />
          <Route path="/products/:slug" element={<RequireAuth><ProductDetailPage /></RequireAuth>} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="/cart" element={<RequireAuth><CartPage /></RequireAuth>} />
          <Route path="/checkout" element={<RequireAuth><CheckoutPage /></RequireAuth>} />
          <Route path="/kyc" element={<RequireAuth><KycPage /></RequireAuth>} />
          <Route path="/my-rentals" element={<RequireAuth><MyRentalsPage /></RequireAuth>} />
          <Route path="/admin" element={<RequireAuth><AdminDashboardPage /></RequireAuth>} />
          <Route
            path="*"
            element={
              <div className="max-w-xl mx-auto px-4 py-20 text-center">
                <h1 className="text-3xl font-bold text-brand-espresso">Page not found</h1>
                <p className="mt-2 text-sm text-brand-muted">
                  The page you are looking for does not exist.
                </p>
                <Link
                  to="/"
                  className="mt-6 inline-block px-5 py-2.5 rounded-lg bg-brand-cocoa text-white text-sm font-semibold hover:bg-brand-caramel"
                >
                  Back to Home
                </Link>
              </div>
            }
          />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
