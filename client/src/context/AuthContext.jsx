import { createContext, useContext, useReducer, useEffect } from 'react';
import { authService } from '../service/auth.service';

const AuthContext = createContext(null);

const initialState = {
  user: JSON.parse(localStorage.getItem('ck_user') || 'null'),
  token: localStorage.getItem('ck_token') || null,
  loading: false,
  error: null,
};

function authReducer(state, action) {
  switch (action.type) {
    case 'LOADING': return { ...state, loading: true, error: null };
    case 'AUTH_SUCCESS':
      localStorage.setItem('ck_token', action.payload.token);
      localStorage.setItem('ck_user', JSON.stringify(action.payload.user));
      return { ...state, loading: false, user: action.payload.user, token: action.payload.token, error: null };
    case 'AUTH_ERROR':
      return { ...state, loading: false, error: action.payload };
    case 'LOGOUT':
      localStorage.removeItem('ck_token');
      localStorage.removeItem('ck_user');
      return { ...state, user: null, token: null };
    default: return state;
  }
} 

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  const login = async (email, password) => {
    dispatch({ type: 'LOADING' });
    try {
      const res = await authService.login({ email, password });
      dispatch({ type: 'AUTH_SUCCESS', payload: res.data.data });
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed';
      dispatch({ type: 'AUTH_ERROR', payload: msg });
      return { success: false, error: msg };
    }
  };

  const register = async (name, email, password) => {
    dispatch({ type: 'LOADING' });
    try {
      const res = await authService.register({ name, email, password, role: 'customer' });
      dispatch({ type: 'AUTH_SUCCESS', payload: res.data.data });
      return { success: true };
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed';
      dispatch({ type: 'AUTH_ERROR', payload: msg });
      return { success: false, error: msg };
    }
  };

  const logout = () => dispatch({ type: 'LOGOUT' });

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};
