import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [localError, setLocalError] = useState('');
  const { login, register, loading, error } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');

    let result;
    if (mode === 'login') {
      result = await login(form.email, form.password);
    } else {
      if (!form.name.trim()) return setLocalError('Name is required');
      result = await register(form.name, form.email, form.password);
    }

    if (result.success) navigate(from, { replace: true });
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-5 py-12 bg-charcoal-50 pb-24 md:pb-12">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex flex-col items-center gap-1">
            <span className="text-5xl">🍳</span>
            <span className="font-display text-2xl font-semibold text-charcoal-950">
              Cloud <span className="text-brand-600">Kitchen</span>
            </span>
          </Link>
        </div>

        {/* Card */}
        <div className="card p-6 md:p-8">
          {/* Tabs */}
          <div className="flex mb-6 bg-charcoal-100 rounded-xl p-1">
            {['login', 'register'].map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setLocalError(''); }}
                className={`flex-1 py-2 rounded-lg text-sm font-medium font-body capitalize transition-all ${
                  mode === m
                    ? 'bg-white text-charcoal-950 shadow-sm'
                    : 'text-charcoal-500 hover:text-charcoal-700'
                }`}
              >
                {m === 'login' ? 'Sign In' : 'Sign Up'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {mode === 'register' && (
              <div>
                <label className="block text-sm font-medium text-charcoal-700 font-body mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  className="input"
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-charcoal-700 font-body mb-1.5">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="input"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-charcoal-700 font-body mb-1.5">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder={mode === 'register' ? 'Min. 6 characters' : '••••••••'}
                className="input"
                required
                minLength={6}
              />
            </div>

            {/* Error */}
            {(error || localError) && (
              <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-600 font-body animate-fade-in">
                {localError || error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary justify-center w-full !py-3 text-base mt-1 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <SpinnerIcon />
                  {mode === 'login' ? 'Signing in...' : 'Creating account...'}
                </span>
              ) : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          {/* Footer note */}
          <p className="text-center text-sm text-charcoal-500 font-body mt-5">
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button
              onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setLocalError(''); }}
              className="text-brand-600 font-medium hover:underline"
            >
              {mode === 'login' ? 'Sign Up' : 'Sign In'}
            </button>
          </p>
        </div>

        <p className="text-center text-xs text-charcoal-400 font-body mt-4">
          By signing in you agree to our Terms & Privacy Policy.
        </p>
      </div>
    </div>
  );
}

function SpinnerIcon() {
  return (
    <svg className="animate-spin" width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}
