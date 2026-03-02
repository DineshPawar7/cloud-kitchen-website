import { useState } from 'react';
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard.jsx';
import { useProducts, useCategories, useDebounce } from '../hooks/index.js';

export default function MenuPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 400);
  const categories = useCategories();

  const { products, pagination, loading } = useProducts({
    search: debouncedSearch || undefined,
    category: category || undefined,
    available: true,
    page,
    limit: 12,
  });

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    setPage(1);
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  return (
    <div className="min-h-screen pb-24 md:pb-10">
      {/* ── Header ──────────────────────────────────────────── */}
      <div className="bg-white border-b border-charcoal-100 sticky top-14 md:top-16 z-30">
        <div className="max-w-6xl mx-auto px-5 py-4 flex flex-col gap-3">
          {/* Search */}
          <div className="relative">
            <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal-400" />
            <input
              type="text"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search dishes..."
              className="input !pl-10"
            />
          </div>

          {/* Category pills */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none -mx-5 px-5">
            <button
              onClick={() => handleCategoryChange('')}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium font-body border transition-all ${
                !category
                  ? 'bg-charcoal-950 text-white border-charcoal-950'
                  : 'bg-white text-charcoal-600 border-charcoal-200'
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat === category ? '' : cat)}
                className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium font-body border transition-all ${
                  category === cat
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'bg-white text-charcoal-600 border-charcoal-200 hover:border-charcoal-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Results ──────────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-5 py-6">
        {/* Count */}
        {!loading && pagination && (
          <p className="text-sm text-charcoal-500 font-body mb-4">
            {pagination.total} dish{pagination.total !== 1 ? 'es' : ''} found
            {category ? ` in "${category}"` : ''}
            {debouncedSearch ? ` for "${debouncedSearch}"` : ''}
          </p>
        )}

        {/* Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-5">
          {loading
            ? Array.from({ length: 12 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>

        {/* Empty state */}
        {!loading && products.length === 0 && (
          <div className="text-center py-20">
            <p className="text-5xl mb-4">🔍</p>
            <h3 className="font-display text-xl text-charcoal-700 mb-2">No dishes found</h3>
            <p className="text-charcoal-500 font-body text-sm">
              Try a different search or category
            </p>
          </div>
        )}

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-10">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="btn-ghost !py-2 !px-4 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              ← Prev
            </button>
            <span className="text-sm text-charcoal-500 font-body px-4">
              Page {page} of {pagination.totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              disabled={page === pagination.totalPages}
              className="btn-ghost !py-2 !px-4 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function SearchIcon({ className }) {
  return (
    <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="11" cy="11" r="8"/>
      <path d="m21 21-4.35-4.35"/>
    </svg>
  );
}
