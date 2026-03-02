import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import Navbar from './components/Navbar.jsx';
import HomePage from './pages/HomePage.jsx';
import MenuPage from './pages/MenuPage.jsx';
import ProductDetailPage from './pages/ProductDetailPage.jsx';
import CartPage from './pages/CartPage.jsx';
import LoginPage from './pages/LoginPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <div className="flex flex-col min-h-screen">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/menu" element={<MenuPage />} />
                <Route path="/product/:id" element={<ProductDetailPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route
                  path="*"
                  element={
                    <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4">
                      <span className="text-6xl">🍽️</span>
                      <h2 className="font-display text-2xl text-charcoal-700">Page not found</h2>
                      <a href="/" className="btn-primary">Go Home</a>
                    </div>
                  }
                />
              </Routes>
            </main>

            {/* Footer (desktop only) */}
            <footer className="hidden md:block border-t border-charcoal-100 bg-white mt-auto">
              <div className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between text-sm text-charcoal-500 font-body">
                <span>🍳 Cloud Kitchen © {new Date().getFullYear()}</span>
                <span>Made with ❤️ for food lovers</span>
              </div>
            </footer>
          </div>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
