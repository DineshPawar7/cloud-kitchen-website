import { createContext, useContext, useReducer, useEffect } from 'react';

const CartContext = createContext(null);
 
const load = () => {
  try {
    return JSON.parse(localStorage.getItem('ck_cart') || '[]');
  } catch {
    return [];
  }
};

function cartReducer(state, action) {
  let next;
  switch (action.type) {
    case 'ADD': {
      const existing = state.find((i) => i.id === action.item.id);
      if (existing) {
        next = state.map((i) =>
          i.id === action.item.id ? { ...i, qty: i.qty + 1 } : i
        );
      } else {
        next = [...state, { ...action.item, qty: 1 }];
      }
      break;
    }
    case 'REMOVE':
      next = state.filter((i) => i.id !== action.id);
      break;
    case 'INCREMENT':
      next = state.map((i) => (i.id === action.id ? { ...i, qty: i.qty + 1 } : i));
      break;
    case 'DECREMENT':
      next = state
        .map((i) => (i.id === action.id ? { ...i, qty: i.qty - 1 } : i))
        .filter((i) => i.qty > 0);
      break;
    case 'CLEAR':
      next = [];
      break;
    default:
      return state;
  }
  localStorage.setItem('ck_cart', JSON.stringify(next));
  return next;
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, [], load);

  const addItem = (item) => dispatch({ type: 'ADD', item });
  const removeItem = (id) => dispatch({ type: 'REMOVE', id });
  const increment = (id) => dispatch({ type: 'INCREMENT', id });
  const decrement = (id) => dispatch({ type: 'DECREMENT', id });
  const clearCart = () => dispatch({ type: 'CLEAR' });

  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const count = items.reduce((sum, i) => sum + i.qty, 0);

  return (
    <CartContext.Provider value={{ items, total, count, addItem, removeItem, increment, decrement, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be inside CartProvider');
  return ctx;
};
