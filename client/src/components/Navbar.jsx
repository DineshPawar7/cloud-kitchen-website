import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
 
export default function Navbar() {
  const { count } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <>
      {/* ── Desktop Top Navbar ──────────────────────────────── */}
      <header className="hidden md:block sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-charcoal-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5">
            <span className="text-2xl">🍳</span>
            <span className="font-display text-xl font-semibold text-charcoal-950">
              Cloud <span className="text-brand-600">Kitchen</span>
            </span>
          </Link>

          {/* Nav links */}
          <nav className="flex items-center gap-1">
            {[['/', 'Home'], ['/menu', 'Menu']].map(([to, label]) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-full text-sm font-medium transition-colors font-body ${
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-charcoal-600 hover:text-charcoal-900 hover:bg-charcoal-100'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-3">
            <Link to="/cart" className="relative p-2.5 rounded-full hover:bg-charcoal-100 transition-colors">
              <CartIcon />
              {count > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-brand-600 text-white text-xs rounded-full flex items-center justify-center font-medium animate-fade-in">
                  {count}
                </span>
              )}
            </Link>

            {user ? (
              <div className="flex items-center gap-2">
                <span className="text-sm text-charcoal-600 font-body">
                  Hi, {user.name.split(' ')[0]}
                </span>
                <button onClick={handleLogout} className="btn-ghost text-sm !py-2">
                  Logout
                </button>
              </div>
            ) : (
              <Link to="/login" className="btn-primary text-sm !py-2">
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* ── Mobile Top Bar ──────────────────────────────────── */}
      <header className="md:hidden sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-charcoal-100">
        <div className="px-4 h-14 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-xl">🍳</span>
            <span className="font-display text-lg font-semibold text-charcoal-950">
              Cloud <span className="text-brand-600">Kitchen</span>
            </span>
          </Link>
          <Link to="/cart" className="relative p-2 rounded-full hover:bg-charcoal-100">
            <CartIcon size={20} />
            {count > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-brand-600 text-white text-xs rounded-full flex items-center justify-center font-medium">
                {count}
              </span>
            )}
          </Link>
        </div>
      </header>

      {/* ── Mobile Bottom Navbar ────────────────────────────── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-charcoal-100 pb-safe">
        <div className="grid grid-cols-3 h-16">
          {[
            { to: '/', icon: HomeIcon, label: 'Home' },
            { to: '/menu', icon: MenuIcon, label: 'Menu' },
            { to: user ? '/cart' : '/login', icon: user ? CartIcon : UserIcon, label: user ? 'Cart' : 'Account' },
          ].map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 transition-colors ${
                  isActive ? 'text-brand-600' : 'text-charcoal-500'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="relative">
                    <Icon size={22} />
                    {label === 'Cart' && count > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-brand-600 text-white text-xs rounded-full flex items-center justify-center">
                        {count}
                      </span>
                    )}
                  </div>
                  <span className={`text-xs font-body ${isActive ? 'font-medium' : ''}`}>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
}

// ── SVG Icons ─────────────────────────────────────────────────
function CartIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
      <line x1="3" y1="6" x2="21" y2="6"/>
      <path d="M16 10a4 4 0 0 1-8 0"/>
    </svg>
  );
}

function HomeIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
      <polyline points="9 22 9 12 15 12 15 22"/>
    </svg>
  );
}

function MenuIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18M3 12h18M3 18h18"/>
    </svg>
  );
}

function UserIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
      <circle cx="12" cy="7" r="4"/>
    </svg>
  );
}
