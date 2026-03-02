import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useProduct } from '../hooks/index.js';
import { useCart } from '../context/CartContext.jsx';
import { useLazyImage } from '../hooks/index.js';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { product, loading, error } = useProduct(id);
  const { addItem, items, increment, decrement } = useCart();
  const { onLoad, onError } = useLazyImage();
  const [activeImg, setActiveImg] = useState(0);

  const cartItem = items.find((i) => i.id === id);
  const images = product?.product_images || [];

  const handleAdd = () => {
    addItem({
      id: product.id,
      title: product.title,
      price: product.price,
      image: images[0]?.image_url,
    });
  };

  if (loading) return <ProductDetailSkeleton />;

  if (error || !product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-5">
        <span className="text-5xl">😕</span>
        <h2 className="font-display text-xl text-charcoal-700">Product not found</h2>
        <Link to="/menu" className="btn-primary">Back to Menu</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-32 md:pb-10">
      {/* Breadcrumb */}
      <div className="max-w-5xl mx-auto px-5 pt-5 pb-2">
        <nav className="flex items-center gap-2 text-sm text-charcoal-500 font-body">
          <Link to="/" className="hover:text-brand-600">Home</Link>
          <span>›</span>
          <Link to="/menu" className="hover:text-brand-600">Menu</Link>
          <span>›</span>
          <span className="text-charcoal-900 truncate max-w-[180px]">{product.title}</span>
        </nav>
      </div>

      <div className="max-w-5xl mx-auto px-5 py-4 grid md:grid-cols-2 gap-8 md:gap-12">
        {/* ── Image Section ──────────────────────────────────── */}
        <div className="flex flex-col gap-3">
          {/* Main image */}
          <div className="relative rounded-2xl overflow-hidden bg-charcoal-100" style={{ paddingTop: '70%' }}>
            <img
              src={images[activeImg]?.image_url || 'https://placehold.co/600x420/f3f4f6/9ca3af?text=🍽️'}
              alt={product.title}
              loading="lazy"
              onLoad={onLoad}
              onError={onError}
              className="absolute inset-0 w-full h-full object-cover animate-fade-in"
              key={activeImg}
            />
            {!product.is_available && (
              <div className="absolute inset-0 bg-charcoal-950/70 flex items-center justify-center">
                <span className="bg-white text-charcoal-800 px-4 py-2 rounded-full text-sm font-medium font-body">
                  Currently Unavailable
                </span>
              </div>
            )}
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button
                  key={img.id}
                  onClick={() => setActiveImg(i)}
                  className={`flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${
                    i === activeImg ? 'border-brand-500' : 'border-transparent'
                  }`}
                >
                  <img
                    src={img.image_url}
                    alt=""
                    loading="lazy"
                    onLoad={onLoad}
                    onError={onError}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── Info Section ───────────────────────────────────── */}
        <div className="flex flex-col gap-4">
          {/* Category + Title */}
          <div>
            <span className="text-xs text-brand-600 font-medium font-body uppercase tracking-widest">
              {product.category}
            </span>
            <h1 className="font-display text-3xl font-bold text-charcoal-950 mt-1 leading-tight">
              {product.title}
            </h1>
          </div>

          {/* Meta */}
          <div className="flex items-center gap-4 text-sm text-charcoal-500 font-body">
            <span className="flex items-center gap-1.5">
              <ClockIcon /> {product.prep_time} min prep
            </span>
            <span className="flex items-center gap-1.5">
              <PhotoIcon /> {images.length} photo{images.length !== 1 ? 's' : ''}
            </span>
          </div>

          {/* Description */}
          <p className="text-charcoal-600 font-body text-sm leading-relaxed">
            {product.description}
          </p>

          {/* Divider */}
          <div className="border-t border-charcoal-100" />

          {/* Price + CTA */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-charcoal-400 font-body">Price</p>
              <p className="font-display text-3xl font-bold text-charcoal-950">
                ₹{product.price.toLocaleString('en-IN')}
              </p>
            </div>

            {product.is_available ? (
              cartItem ? (
                <div className="flex items-center gap-3 bg-brand-50 border border-brand-200 rounded-full px-4 py-2">
                  <button
                    onClick={() => decrement(product.id)}
                    className="w-7 h-7 rounded-full bg-brand-600 text-white flex items-center justify-center hover:bg-brand-700 transition-colors text-lg font-bold"
                  >
                    −
                  </button>
                  <span className="font-display text-lg font-semibold text-brand-700 min-w-[1.5rem] text-center">
                    {cartItem.qty}
                  </span>
                  <button
                    onClick={() => increment(product.id)}
                    className="w-7 h-7 rounded-full bg-brand-600 text-white flex items-center justify-center hover:bg-brand-700 transition-colors text-lg font-bold"
                  >
                    +
                  </button>
                </div>
              ) : (
                <button onClick={handleAdd} className="btn-primary !py-3 !px-6 text-base">
                  Add to Cart
                </button>
              )
            ) : (
              <span className="badge bg-charcoal-100 text-charcoal-500">Unavailable</span>
            )}
          </div>

          {/* Cart link */}
          {cartItem && (
            <Link to="/cart" className="btn-secondary text-sm justify-center">
              View Cart →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

function ProductDetailSkeleton() {
  return (
    <div className="max-w-5xl mx-auto px-5 py-8 grid md:grid-cols-2 gap-8">
      <div>
        <div className="skeleton rounded-2xl" style={{ paddingTop: '70%' }} />
        <div className="flex gap-2 mt-3">
          {[1, 2, 3].map((i) => <div key={i} className="skeleton w-16 h-16 rounded-xl" />)}
        </div>
      </div>
      <div className="flex flex-col gap-4 mt-4">
        <div className="skeleton h-4 w-24 rounded" />
        <div className="skeleton h-9 w-3/4 rounded" />
        <div className="skeleton h-4 w-40 rounded" />
        <div className="skeleton h-20 w-full rounded" />
        <div className="border-t border-charcoal-100" />
        <div className="flex justify-between items-center">
          <div className="skeleton h-9 w-24 rounded" />
          <div className="skeleton h-11 w-32 rounded-full" />
        </div>
      </div>
    </div>
  );
}

function ClockIcon() {
  return (
    <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/>
      <polyline points="12 6 12 12 16 14"/>
    </svg>
  );
}

function PhotoIcon() {
  return (
    <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
      <circle cx="8.5" cy="8.5" r="1.5"/>
      <polyline points="21 15 16 10 5 21"/>
    </svg>
  );
}
