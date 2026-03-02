import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { productService } from '../service/product.service.js';
import { useToast } from '../components/Toast.jsx';

export default function ManageProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const toast = useToast();

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (search) params.search = search;
      if (category) params.category = category;

      const res = await productService.getAll(params);
      setProducts(res.data.data.products);
      setPagination(res.data.data.pagination);
    } catch {
      toast('Failed to load products', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, search, category]);

  useEffect(() => {
    productService.getCategories().then((r) => setCategories(r.data.data.categories)).catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(fetchProducts, search ? 400 : 0);
    return () => clearTimeout(t);
  }, [fetchProducts]);

  const handleToggle = async (id) => {
    setTogglingId(id);
    try {
      const res = await productService.toggleAvailability(id);
      const updated = res.data.data.product;
      setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, is_available: updated.is_available } : p)));
      toast(`Product is now ${updated.is_available ? 'available' : 'unavailable'}`, 'success');
    } catch {
      toast('Toggle failed', 'error');
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    setConfirmDelete(null);
    try {
      await productService.delete(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      toast('Product deleted', 'success');
    } catch {
      toast('Delete failed', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-7">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-100">Manage Products</h1>
          <p className="text-slate-500 text-sm font-body mt-0.5">
            {pagination ? `${pagination.total} total products` : 'Loading...'}
          </p>
        </div>
        <Link to="/dashboard/add-product" className="btn-primary">
          <PlusIcon /> Add Product
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search products..."
            className="input !pl-9"
          />
        </div>
        <select
          value={category}
          onChange={(e) => { setCategory(e.target.value); setPage(1); }}
          className="input sm:w-44"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/[0.06]">
                {['Product', 'Category', 'Price', 'Prep', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="px-5 py-3.5 text-left text-xs font-display text-slate-500 uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {loading
                ? Array.from({ length: 6 }).map((_, i) => (
                    <tr key={i}>
                      {Array.from({ length: 6 }).map((_, j) => (
                        <td key={j} className="px-5 py-4">
                          <div className="h-4 bg-white/5 rounded animate-pulse w-20" />
                        </td>
                      ))}
                    </tr>
                  ))
                : products.map((p) => (
                    <tr key={p.id} className="hover:bg-white/[0.02] transition-colors group">
                      {/* Product */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl overflow-hidden bg-white/5 flex-shrink-0">
                            {p.product_images?.[0] ? (
                              <img src={p.product_images[0].image_url} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-base">🍽️</div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-display text-sm font-medium text-slate-200 truncate max-w-[180px]">
                              {p.title}
                            </p>
                            <p className="text-xs text-slate-600 font-mono truncate max-w-[180px]">
                              {p.product_images?.length || 0} image{p.product_images?.length !== 1 ? 's' : ''}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="px-5 py-4">
                        <span className="text-xs font-body text-slate-400 bg-white/5 px-2.5 py-1 rounded-lg">
                          {p.category}
                        </span>
                      </td>

                      {/* Price */}
                      <td className="px-5 py-4">
                        <span className="font-mono text-sm text-slate-200">
                          ₹{Number(p.price).toLocaleString('en-IN')}
                        </span>
                      </td>

                      {/* Prep time */}
                      <td className="px-5 py-4">
                        <span className="font-mono text-xs text-slate-400">{p.prep_time}m</span>
                      </td>

                      {/* Status + Toggle */}
                      <td className="px-5 py-4">
                        <button
                          onClick={() => handleToggle(p.id)}
                          disabled={togglingId === p.id}
                          className={`flex items-center gap-1.5 transition-opacity ${togglingId === p.id ? 'opacity-50' : ''}`}
                        >
                          {p.is_available ? (
                            <span className="badge-available">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                              Live
                            </span>
                          ) : (
                            <span className="badge-unavailable">
                              <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                              Off
                            </span>
                          )}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/dashboard/edit-product/${p.id}`}
                            className="btn-ghost !px-3 !py-1.5 text-xs"
                          >
                            Edit
                          </Link>
                          {confirmDelete === p.id ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleDelete(p.id)}
                                disabled={deletingId === p.id}
                                className="btn-danger !px-3 !py-1.5 text-xs"
                              >
                                {deletingId === p.id ? '...' : 'Confirm'}
                              </button>
                              <button
                                onClick={() => setConfirmDelete(null)}
                                className="text-xs text-slate-500 hover:text-slate-300 font-body"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setConfirmDelete(p.id)}
                              className="btn-danger !px-3 !py-1.5 text-xs"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>

        {!loading && products.length === 0 && (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">📦</p>
            <p className="font-display text-slate-400 mb-4">No products found</p>
            <Link to="/dashboard/add-product" className="btn-primary">Add Product</Link>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-6">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="btn-ghost !py-1.5 !px-3 text-xs disabled:opacity-30"
          >
            ← Prev
          </button>
          <span className="font-mono text-xs text-slate-500">
            {page} / {pagination.totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
            disabled={page === pagination.totalPages}
            className="btn-ghost !py-1.5 !px-3 text-xs disabled:opacity-30"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}

function PlusIcon() {
  return (
    <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
    </svg>
  );
}

function SearchIcon({ className }) {
  return (
    <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
    </svg>
  );
}
