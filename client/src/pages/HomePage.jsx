import { useState } from 'react';
import { Link } from 'react-router-dom';
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard.jsx';
import { useProducts, useCategories } from '../hooks/index.js';

const HERO_FOODS = ['🍛', '🍕', '🥗', '🍜', '🥘', '🍣'];

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState(null);
  const categories = useCategories();

  const { products: featured, loading: featLoading } = useProducts({
    limit: 6,
    available: true,
    ...(activeCategory ? { category: activeCategory } : {}),
  });

  return (
    <div className="min-h-screen pb-24 md:pb-8">
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-charcoal-950 text-white">
        {/* Background texture */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `radial-gradient(circle at 20% 50%, #f97316 0%, transparent 60%),
                              radial-gradient(circle at 80% 20%, #ea580c 0%, transparent 50%)`,
          }}
        />

        <div className="relative max-w-6xl mx-auto px-5 py-16 md:py-24 flex flex-col md:flex-row items-center gap-10">
          {/* Text */}
          <div className="flex-1 text-center md:text-left">
            <p className="text-brand-400 font-mono text-sm tracking-widest uppercase mb-4 animate-fade-up">
              Fresh • Fast • Flavorful
            </p>
            <h1 className="font-display text-4xl md:text-6xl font-bold leading-tight text-balance animate-fade-up" style={{ animationDelay: '0.1s' }}>
              Home-cooked food,
              <br />
              <span className="text-brand-400 italic">delivered</span> to you.
            </h1>
            <p className="mt-5 text-charcoal-300 font-body leading-relaxed max-w-md mx-auto md:mx-0 text-base animate-fade-up" style={{ animationDelay: '0.2s' }}>
              Authentic recipes prepared by passionate home chefs. No preservatives, no shortcuts — just real food made with care.
            </p>
            <div className="mt-8 flex items-center gap-3 justify-center md:justify-start animate-fade-up" style={{ animationDelay: '0.3s' }}>
              <Link to="/menu" className="btn-primary text-base !px-7 !py-3">
                Explore Menu
              </Link>
              <Link to="/menu" className="btn-ghost border-charcoal-700 text-charcoal-300 hover:text-white hover:border-charcoal-500 text-base !px-7 !py-3">
                View Categories
              </Link>
            </div>

            {/* Stats */}
            <div className="mt-10 flex gap-8 justify-center md:justify-start animate-fade-up" style={{ animationDelay: '0.4s' }}>
              {[['50+', 'Menu Items'], ['30min', 'Avg Delivery'], ['4.9★', 'Rating']].map(([val, label]) => (
                <div key={label}>
                  <p className="font-display text-2xl font-bold text-white">{val}</p>
                  <p className="text-charcoal-400 text-xs font-body mt-0.5">{label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Floating emoji grid */}
          <div className="hidden md:grid grid-cols-3 gap-4 flex-shrink-0">
            {HERO_FOODS.map((emoji, i) => (
              <div
                key={i}
                className="w-20 h-20 rounded-2xl bg-white/10 backdrop-blur-sm flex items-center justify-center text-4xl animate-fade-up"
                style={{ animationDelay: `${0.1 + i * 0.08}s` }}
              >
                {emoji}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories ───────────────────────────────────────── */}
      {categories.length > 0 && (
        <section className="max-w-6xl mx-auto px-5 py-10">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-2xl font-semibold text-charcoal-950">
              Browse by Category
            </h2>
            <Link to="/menu" className="text-brand-600 text-sm font-medium font-body hover:underline">
              View all →
            </Link>
          </div>

          <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-none -mx-5 px-5">
            <button
              onClick={() => setActiveCategory(null)}
              className={`flex-shrink-0 px-5 py-2.5 rounded-full text-sm font-medium font-body border transition-all ${
                !activeCategory
                  ? 'bg-charcoal-950 text-white border-charcoal-950'
                  : 'bg-white text-charcoal-700 border-charcoal-200 hover:border-charcoal-400'
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat === activeCategory ? null : cat)}
                className={`flex-shrink-0 px-5 py-2.5 rounded-full text-sm font-medium font-body border transition-all ${
                  activeCategory === cat
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'bg-white text-charcoal-700 border-charcoal-200 hover:border-charcoal-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* ── Featured Products ─────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-5 pb-10">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display text-2xl font-semibold text-charcoal-950">
            {activeCategory ? activeCategory : 'Featured Dishes'}
          </h2>
          <Link to="/menu" className="text-brand-600 text-sm font-medium font-body hover:underline">
            See all →
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-5">
          {featLoading
            ? Array.from({ length: 6 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : featured.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>

        {!featLoading && featured.length === 0 && (
          <div className="text-center py-16 text-charcoal-400">
            <p className="text-4xl mb-3">🍽️</p>
            <p className="font-display text-lg">No dishes found in this category</p>
          </div>
        )}
      </section>

      {/* ── Why Us ───────────────────────────────────────────── */}
      <section className="bg-brand-50 border-y border-brand-100 py-12 px-5">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="font-display text-2xl font-semibold text-charcoal-950 mb-8">
            Why Cloud Kitchen?
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              ['🌿', 'Fresh Ingredients', 'Sourced daily, no preservatives'],
              ['⚡', 'Fast Delivery', 'Hot food in under 30 minutes'],
              ['👨‍🍳', 'Home Recipes', 'Made by passionate cooks'],
              ['📦', 'Safe Packaging', 'Hygienic & eco-friendly'],
            ].map(([icon, title, desc]) => (
              <div key={title} className="flex flex-col items-center gap-2 p-4">
                <span className="text-3xl">{icon}</span>
                <h3 className="font-display font-semibold text-charcoal-900 text-sm">{title}</h3>
                <p className="text-charcoal-500 text-xs font-body text-center">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
