import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useLazyImage } from '../hooks/index.js';

export default function CartPage() {
  const { items, total, count, increment, decrement, removeItem, clearCart } = useCart();
  const { user } = useAuth();
  const { onLoad, onError } = useLazyImage();

  const delivery = count > 0 ? 40 : 0;
  const grandTotal = total + delivery;

  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-5 px-5 pb-24 md:pb-0">
        <div className="text-7xl animate-pulse-slow">🛒</div>
        <h2 className="font-display text-2xl text-charcoal-800">Your cart is empty</h2>
        <p className="text-charcoal-500 font-body text-center text-sm">
          Looks like you haven't added anything yet. Let's fix that!
        </p>
        <Link to="/menu" className="btn-primary mt-2">
          Browse Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-32 md:pb-10">
      <div className="max-w-4xl mx-auto px-5 py-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-display text-2xl font-bold text-charcoal-950">
            Your Cart ({count} item{count !== 1 ? 's' : ''})
          </h1>
          <button
            onClick={clearCart}
            className="text-sm text-charcoal-400 hover:text-red-500 transition-colors font-body"
          >
            Clear all
          </button>
        </div>

        <div className="grid md:grid-cols-[1fr_320px] gap-6">
          {/* ── Cart Items ──────────────────────────────────── */}
          <div className="flex flex-col gap-3">
            {items.map((item) => (
              <div key={item.id} className="card p-4 flex items-center gap-4 animate-fade-in">
                {/* Image */}
                <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-charcoal-100">
                  <img
                    src={item.image || 'https://placehold.co/80x80/f3f4f6/9ca3af?text=🍽️'}
                    alt={item.title}
                    loading="lazy"
                    onLoad={onLoad}
                    onError={onError}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-display text-base font-semibold text-charcoal-900 truncate">
                    {item.title}
                  </h3>
                  <p className="text-brand-600 font-body font-medium text-sm mt-0.5">
                    ₹{item.price.toLocaleString('en-IN')} each
                  </p>
                </div>

                {/* Qty controls */}
                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center gap-2 bg-charcoal-100 rounded-full px-3 py-1.5">
                    <button
                      onClick={() => decrement(item.id)}
                      className="w-6 h-6 rounded-full bg-white shadow-sm text-charcoal-700 hover:text-brand-600 flex items-center justify-center font-bold transition-colors"
                    >
                      −
                    </button>
                    <span className="font-body font-medium text-charcoal-900 min-w-[1rem] text-center text-sm">
                      {item.qty}
                    </span>
                    <button
                      onClick={() => increment(item.id)}
                      className="w-6 h-6 rounded-full bg-white shadow-sm text-charcoal-700 hover:text-brand-600 flex items-center justify-center font-bold transition-colors"
                    >
                      +
                    </button>
                  </div>
                  <p className="font-display font-bold text-charcoal-950 text-sm">
                    ₹{(item.price * item.qty).toLocaleString('en-IN')}
                  </p>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-xs text-charcoal-400 hover:text-red-500 transition-colors font-body"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* ── Order Summary ───────────────────────────────── */}
          <div className="md:sticky md:top-28 self-start">
            <div className="card p-5 flex flex-col gap-4">
              <h2 className="font-display text-lg font-semibold text-charcoal-950">
                Order Summary
              </h2>

              <div className="flex flex-col gap-2.5 text-sm font-body">
                <div className="flex justify-between text-charcoal-600">
                  <span>Subtotal ({count} items)</span>
                  <span>₹{total.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-charcoal-600">
                  <span>Delivery</span>
                  <span>₹{delivery}</span>
                </div>
                <div className="border-t border-charcoal-100 pt-2.5 flex justify-between font-semibold text-charcoal-950 text-base">
                  <span className="font-display">Total</span>
                  <span className="font-display text-lg">₹{grandTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {user ? (
                <button className="btn-primary justify-center w-full !py-3 text-base">
                  Place Order
                </button>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link to="/login" className="btn-primary justify-center w-full !py-3 text-base">
                    Login to Order
                  </Link>
                  <p className="text-xs text-charcoal-500 font-body text-center">
                    Sign in to place your order
                  </p>
                </div>
              )}

              <Link to="/menu" className="btn-ghost justify-center w-full text-sm">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Fixed bottom bar (mobile) */}
      <div className="md:hidden fixed bottom-16 left-0 right-0 bg-white border-t border-charcoal-100 px-5 py-3 pb-safe">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-charcoal-500 font-body">Total</p>
            <p className="font-display text-xl font-bold text-charcoal-950">
              ₹{grandTotal.toLocaleString('en-IN')}
            </p>
          </div>
          {user ? (
            <button className="btn-primary !py-2.5">Place Order</button>
          ) : (
            <Link to="/login" className="btn-primary !py-2.5">Login to Order</Link>
          )}
        </div>
      </div>
    </div>
  );
}
