import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productService } from '../service/product.service.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function OverviewPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentProducts, setRecentProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await productService.getAll({ limit: 100 });
        const products = res.data.data.products;
        const total = res.data.data.pagination.total;
        const available = products.filter((p) => p.is_available).length;
        const unavailable = products.filter((p) => !p.is_available).length;
        const categories = [...new Set(products.map((p) => p.category))].length;

        setStats({ total, available, unavailable, categories });
        setRecentProducts(products.slice(0, 5));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <p className="text-slate-500 font-body text-sm">{greeting},</p>
        <h1 className="font-display text-2xl md:text-3xl font-bold text-slate-100 mt-0.5">
          {user?.name} 👋
        </h1>
        <p className="text-slate-400 font-body text-sm mt-1">
          Here's what's happening in your kitchen today.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="stat-card" style={{ animationDelay: `${i * 0.08}s` }}>
                <div className="bg-white/5 animate-pulse rounded-lg h-8 w-16" />
                <div className="bg-white/5 animate-pulse rounded-lg h-4 w-24" />
              </div>
            ))
          : [
              { label: 'Total Products', value: stats?.total ?? 0, icon: '📦', color: 'text-blue-400' },
              { label: 'Available', value: stats?.available ?? 0, icon: '✅', color: 'text-emerald-400' },
              { label: 'Unavailable', value: stats?.unavailable ?? 0, icon: '⏸️', color: 'text-amber-400' },
              { label: 'Categories', value: stats?.categories ?? 0, icon: '🗂️', color: 'text-purple-400' },
            ].map(({ label, value, icon, color }, i) => (
              <div
                key={label}
                className="stat-card"
                style={{ animationDelay: `${i * 0.08}s` }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl">{icon}</span>
                  <span className={`font-display text-3xl font-bold ${color}`}>{value}</span>
                </div>
                <p className="font-body text-xs text-slate-400">{label}</p>
              </div>
            ))}
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 gap-4 mb-8">
        <Link
          to="/dashboard/add-product"
          className="card-hover p-5 flex items-center gap-4 group animate-fade-in"
        >
          <div className="w-12 h-12 rounded-2xl bg-brand-600/20 border border-brand-500/30 flex items-center justify-center flex-shrink-0 group-hover:bg-brand-600/30 transition-colors">
            <span className="text-2xl">➕</span>
          </div>
          <div>
            <p className="font-display font-semibold text-slate-100 text-sm">Add New Product</p>
            <p className="font-body text-xs text-slate-500 mt-0.5">Upload images and create a new dish</p>
          </div>
          <span className="ml-auto text-slate-600 group-hover:text-brand-400 transition-colors">→</span>
        </Link>

        <Link
          to="/dashboard/products"
          className="card-hover p-5 flex items-center gap-4 group animate-fade-in"
          style={{ animationDelay: '0.1s' }}
        >
          <div className="w-12 h-12 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center flex-shrink-0 group-hover:bg-blue-600/30 transition-colors">
            <span className="text-2xl">🗂️</span>
          </div>
          <div>
            <p className="font-display font-semibold text-slate-100 text-sm">Manage Products</p>
            <p className="font-body text-xs text-slate-500 mt-0.5">Edit, delete, or toggle availability</p>
          </div>
          <span className="ml-auto text-slate-600 group-hover:text-blue-400 transition-colors">→</span>
        </Link>
      </div>

      {/* Recent Products */}
      <div className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-base font-semibold text-slate-200">Recent Products</h2>
          <Link to="/dashboard/products" className="text-brand-400 text-xs font-body hover:underline">
            View all →
          </Link>
        </div>

        {loading ? (
          <div className="card divide-y divide-white/[0.05]">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="px-5 py-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/5 animate-pulse" />
                <div className="flex-1 flex flex-col gap-2">
                  <div className="h-3.5 w-40 bg-white/5 animate-pulse rounded" />
                  <div className="h-3 w-24 bg-white/5 animate-pulse rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : recentProducts.length === 0 ? (
          <div className="card p-10 text-center">
            <p className="text-3xl mb-3">🍽️</p>
            <p className="font-display text-slate-400">No products yet.</p>
            <Link to="/dashboard/add-product" className="btn-primary mt-4">Add your first dish</Link>
          </div>
        ) : (
          <div className="card divide-y divide-white/[0.04]">
            {recentProducts.map((p) => (
              <div key={p.id} className="px-5 py-3.5 flex items-center gap-4 hover:bg-white/[0.03] transition-colors">
                {/* Thumbnail */}
                <div className="w-10 h-10 rounded-xl overflow-hidden bg-white/5 flex-shrink-0">
                  {p.product_images?.[0] ? (
                    <img src={p.product_images[0].image_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-lg">🍽️</div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-display text-sm font-medium text-slate-200 truncate">{p.title}</p>
                  <p className="font-mono text-xs text-slate-500">
                    ₹{p.price.toLocaleString('en-IN')} · {p.category}
                  </p>
                </div>

                {/* Status */}
                <span className={p.is_available ? 'badge-available' : 'badge-unavailable'}>
                  <span className={`w-1.5 h-1.5 rounded-full ${p.is_available ? 'bg-emerald-400' : 'bg-red-400'}`} />
                  {p.is_available ? 'Live' : 'Off'}
                </span>

                {/* Actions */}
                <Link
                  to={`/dashboard/edit-product/${p.id}`}
                  className="text-xs text-slate-500 hover:text-brand-400 transition-colors font-body"
                >
                  Edit
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
