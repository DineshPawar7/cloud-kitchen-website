import { createContext, useContext, useReducer } from 'react';
import api from '../apis/api.js';

const AuthContext = createContext(null);

const initialState = {
  user: JSON.parse(localStorage.getItem('dk_user') || 'null'),
  token: localStorage.getItem('dk_token') || null,
  loading: false,
  error: null,
};

function reducer(state, action) {
  switch (action.type) {
    case 'LOADING': return { ...state, loading: true, error: null };
    case 'SUCCESS':
      localStorage.setItem('dk_token', action.payload.token);
      localStorage.setItem('dk_user', JSON.stringify(action.payload.user));
      return { ...state, loading: false, ...action.payload, error: null };
    case 'ERROR': return { ...state, loading: false, error: action.payload };
    case 'LOGOUT':
      localStorage.removeItem('dk_token');
      localStorage.removeItem('dk_user');
      return { ...state, user: null, token: null };
    default: return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const login = async (email, password) => {
    dispatch({ type: 'LOADING' });
    try {
      const res = await api.post('/api/auth/login', { email, password });
      const { user, token } = res.data.data;

      if (user.role !== 'owner') {
        dispatch({ type: 'ERROR', payload: 'Access denied. Owner account required.' });
        return { success: false };
      }

      dispatch({ type: 'SUCCESS', payload: { user, token } });
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed';
      dispatch({ type: 'ERROR', payload: msg });
      return { success: false, error: msg };
    }
  };

  const logout = () => dispatch({ type: 'LOGOUT' });

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};
