import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useLazyImage } from '../hooks/index.js';

export default function ProductCard({ product }) {
  const { addItem, items } = useCart();
  const { onLoad, onError } = useLazyImage();

  const inCart = items.find((i) => i.id === product.id);
  const image = product.product_images?.[0]?.image_url;

  const handleAdd = (e) => {
    e.preventDefault();
    addItem({
      id: product.id,
      title: product.title,
      price: product.price,
      image: image,
    });
  };

  return (
    <Link to={`/product/${product.id}`} className="card group flex flex-col overflow-hidden animate-fade-up">
      {/* Image */}
      <div className="relative overflow-hidden bg-charcoal-100" style={{ paddingTop: '65%' }}>
        <img
          src={image || 'https://placehold.co/400x260/f3f4f6/9ca3af?text=🍽️'}
          alt={product.title}
          loading="lazy"
          onLoad={onLoad}
          onError={onError}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Badge */}
        {!product.is_available && (
          <div className="absolute inset-0 bg-charcoal-950/60 flex items-center justify-center">
            <span className="badge bg-charcoal-800 text-white">Unavailable</span>
          </div>
        )}

        {/* Prep time tag */}
        <div className="absolute top-2.5 left-2.5">
          <span className="badge bg-white/90 text-charcoal-700 gap-1 backdrop-blur-sm">
            <ClockIcon /> {product.prep_time} min
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-3.5 flex flex-col gap-2 flex-1">
        <div>
          <span className="text-xs text-brand-600 font-medium font-body uppercase tracking-wide">
            {product.category}
          </span>
          <h3 className="font-display text-base font-semibold text-charcoal-900 leading-snug mt-0.5 line-clamp-1">
            {product.title}
          </h3>
          <p className="text-xs text-charcoal-500 font-body mt-1 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        <div className="flex items-center justify-between mt-auto pt-2">
          <span className="font-display text-lg font-bold text-charcoal-950">
            ₹{product.price.toLocaleString('en-IN')}
          </span>

          {product.is_available && (
            <button
              onClick={handleAdd}
              className={`px-3.5 py-1.5 rounded-full text-sm font-medium font-body transition-all duration-200 active:scale-95 ${
                inCart
                  ? 'bg-brand-100 text-brand-700 border border-brand-200'
                  : 'bg-brand-600 hover:bg-brand-700 text-white'
              }`}
            >
              {inCart ? `In cart (${inCart.qty})` : '+ Add'}
            </button>
          )}
        </div>
      </div>
    </Link>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="skeleton" style={{ paddingTop: '65%' }} />
      <div className="p-3.5 flex flex-col gap-3">
        <div className="skeleton h-3 w-16 rounded" />
        <div className="skeleton h-5 w-3/4 rounded" />
        <div className="skeleton h-3 w-full rounded" />
        <div className="skeleton h-3 w-2/3 rounded" />
        <div className="flex justify-between items-center mt-1">
          <div className="skeleton h-6 w-16 rounded" />
          <div className="skeleton h-8 w-20 rounded-full" />
        </div>
      </div>
    </div>
  );
}

function ClockIcon() {
  return (
    <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/>
      <polyline points="12 6 12 12 16 14"/>
    </svg>
  );
}
